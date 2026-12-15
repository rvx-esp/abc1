"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authRatelimit } from "@/lib/ratelimit";

export type FormState = { ok: boolean; message: string };

async function limited(kind: string) {
  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    return !(await authRatelimit.limit(`${kind}:${ip}`)).success;
  } catch {
    return false; // Upstash not configured
  }
}

export async function askQuestion(productId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const data = z
    .object({ name: z.string().trim().min(1).max(60), question: z.string().trim().min(5).max(500) })
    .safeParse(Object.fromEntries(formData));
  if (!data.success) return { ok: false, message: "Enter your name and a question." };
  if (await limited("question")) return { ok: false, message: "Please try again in a minute." };
  if (!(await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })))
    return { ok: false, message: "Product not found." };
  await prisma.question.create({ data: { productId, ...data.data } });
  return { ok: true, message: "Thanks! Your question appears here once we answer it." };
}

export async function requestStockAlert(productId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const email = z.email().max(254).safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return { ok: false, message: "Enter a valid email." };
  if (await limited("stock")) return { ok: false, message: "Please try again in a minute." };
  if (!(await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })))
    return { ok: false, message: "Product not found." };
  await prisma.stockAlert.upsert({
    where: { productId_email: { productId, email: email.data } },
    create: { productId, email: email.data },
    update: {},
  });
  revalidatePath("/admin/questions");
  return { ok: true, message: "We will email you when it is back." };
}
