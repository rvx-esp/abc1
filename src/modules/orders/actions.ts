"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { cancelOrder } from "./cancel";

export async function cancelMyOrder(orderId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return;
  const order = await prisma.order.findFirst({ where: { id: orderId, userId: session.user.id } });
  if (!order) return;
  await cancelOrder(order.id, ["PENDING", "PROCESSING"], "Cancelled by customer");
  revalidatePath(`/account/orders/${order.orderNumber}`);
}

export async function updateRefund(id: string, formData: FormData) {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role ?? "";
  if (!["SUPER_ADMIN", "MANAGER"].includes(role)) throw new Error("Unauthorized");

  const refund = await prisma.refund.findUnique({ where: { id }, include: { order: true } });
  if (!refund || refund.status !== "PENDING") return;

  const status = formData.get("status") === "REJECTED" ? "REJECTED" : formData.get("status") === "COMPLETED" ? "COMPLETED" : "PENDING";
  const amount = Number(formData.get("amount"));
  if (!(amount > 0 && amount <= refund.order.totalAmount)) return;
  const reference = String(formData.get("reference") ?? "").trim().slice(0, 100);
  if (status === "COMPLETED" && !reference) return;

  await prisma.$transaction(async (tx) => {
    const { count } = await tx.refund.updateMany({
      where: { id, status: "PENDING" },
      data: { status, amount, reference },
    });
    if (count && status === "COMPLETED") {
      await tx.order.update({ where: { id: refund.orderId }, data: { paymentStatus: "REFUNDED" } });
    }
  });
  revalidatePath("/admin/refunds");
}
