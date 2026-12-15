"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { openRefund } from "@/modules/orders/cancel";
import { canReturn } from "./policy";

export async function requestReturn(orderId: string, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return;
  const reason = z.string().trim().min(10).max(1000).safeParse(formData.get("reason"));
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: session.user.id } });
  if (!reason.success || !order || !canReturn(order)) return;

  await prisma.returnRequest.upsert({
    where: { orderId },
    create: { orderId, reason: reason.data },
    update: {},
  });
  revalidatePath(`/account/orders/${order.orderNumber}`);
}

export async function updateReturn(id: string, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role ?? "";
  if (!["SUPER_ADMIN", "MANAGER"].includes(role)) throw new Error("Unauthorized");

  const updated = await prisma.returnRequest.update({
    where: { id },
    data: {
      status: z.enum(["PENDING", "APPROVED", "REJECTED", "COMPLETED"]).parse(formData.get("status")),
      adminNote: z.string().max(500).parse(formData.get("note") ?? ""),
    },
  });
  // A completed return puts money owed on the refunds list.
  if (updated.status === "COMPLETED") {
    await prisma.$transaction((tx) => openRefund(tx, updated.orderId, "Product returned"));
  }
  revalidatePath("/admin/returns");
}
