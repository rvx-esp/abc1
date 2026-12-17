"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";
import { createAuditLog } from "./actions/audit-actions";

const ALLOWED_ROLES = ["SUPER_ADMIN", "CONTENT_EDITOR"];

const isUrlOrPath = (v: string) => v === "" || v.startsWith("/") || /^https?:\/\//.test(v);

const promoSchema = z.object({
  isActive: z.boolean(),
  label: z.string().trim().max(60).optional().default(""),
  title: z.string().trim().min(1, "Title is required").max(120),
  text: z.string().trim().max(250).optional().default(""),
  buttonText: z.string().trim().max(40).optional().default(""),
  link: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine(isUrlOrPath, "Link must start with / or http(s)://"),
  image: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine(isUrlOrPath, "Image must be an uploaded image or a link"),
});

export type PromoBannerInput = z.input<typeof promoSchema>;

export async function updatePromoBanner(input: PromoBannerInput) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || !ALLOWED_ROLES.includes(String(session.user.role))) {
    throw new Error("Unauthorized");
  }

  const data = promoSchema.parse(input);

  await prisma.promoBanner.upsert({
    where: { id: "main" },
    update: data,
    create: { id: "main", ...data },
  });

  await createAuditLog({
    adminId: session.user.id,
    action: "PROMO_BANNER_UPDATE",
    entityType: "SETTINGS",
    entityId: "promo-banner",
    details: `Updated homepage promo banner "${data.title}"`,
  });

  revalidatePath("/");
  revalidatePath("/admin/appearance");
  updateTag("promo-banner");
  return { success: true };
}
