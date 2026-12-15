"use server";

import { notifyBackInStock } from "@/modules/alerts/notify";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { assertStaff } from "./guard";
import { averageCost } from "./calc";

const text = z.string().trim().max(200);
const money = z.coerce.number().min(0).max(100_000_000);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).transform((d) => new Date(`${d}T12:00:00+06:00`));

export async function addSupplier(formData: FormData) {
  await assertStaff();
  const data = z.object({ name: text.min(1), phone: text, address: text }).parse(Object.fromEntries(formData));
  await prisma.supplier.upsert({ where: { name: data.name }, create: data, update: data });
  revalidatePath("/admin/suppliers");
}

/** Records goods received: adds stock and updates each product's average cost. */
export async function addPurchase(formData: FormData) {
  const session = await assertStaff();
  const head = z
    .object({ supplierId: text.min(1), invoiceNo: text, paid: money, date: day })
    .parse(Object.fromEntries(formData));

  const quantities = formData.getAll("quantity");
  const costs = formData.getAll("unitCost");
  const items = formData
    .getAll("productId")
    .map((productId, i) => ({ productId: String(productId), quantity: quantities[i], unitCost: costs[i] }))
    .filter((row) => row.productId)
    .map((row) =>
      z.object({ productId: z.string(), quantity: z.coerce.number().int().positive().max(100_000), unitCost: money }).parse(row),
    );
  if (!items.length) redirect("/admin/purchases?error=empty");

  const total = items.reduce((sum, i) => sum + i.quantity * i.unitCost, 0);

  await prisma.$transaction(async (tx) => {
    await tx.purchase.create({ data: { ...head, total, items: { create: items } } });
    for (const item of items) {
      const product = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
        include: { cost: true },
      });
      const oldStock = product.stock - item.quantity;
      const amount = averageCost(oldStock, product.cost?.amount ?? null, item.quantity, item.unitCost);
      await tx.productCost.upsert({
        where: { productId: item.productId },
        create: { productId: item.productId, amount },
        update: { amount },
      });
      await tx.stockLog.create({
        data: {
          productId: item.productId,
          userId: session.user.id,
          oldStock,
          newStock: product.stock,
          change: item.quantity,
          reason: "Purchase",
        },
      });
    }
  });
  revalidatePath("/admin/purchases");
  await notifyBackInStock();
  redirect("/admin/purchases");
}

export async function payPurchase(id: string, formData: FormData) {
  await assertStaff();
  const amount = money.parse(formData.get("amount"));
  const purchase = await prisma.purchase.findUniqueOrThrow({ where: { id } });
  if (amount <= 0 || purchase.paid + amount > purchase.total + 0.001) return;
  await prisma.purchase.update({ where: { id }, data: { paid: { increment: amount } } });
  revalidatePath("/admin/purchases");
}

export async function addExpense(formData: FormData) {
  await assertStaff();
  const data = z
    .object({ category: text.min(1), amount: money.positive(), note: text, date: day })
    .parse(Object.fromEntries(formData));
  await prisma.expense.create({ data });
  revalidatePath("/admin/expenses");
}

export async function deleteExpense(id: string) {
  await assertStaff();
  await prisma.expense.delete({ where: { id } });
  revalidatePath("/admin/expenses");
}

export async function saveStockSettings(productId: string, formData: FormData) {
  await assertStaff();
  const lowStockAt = z.coerce.number().int().min(0).max(10_000).parse(formData.get("lowStockAt"));
  await prisma.product.update({ where: { id: productId }, data: { lowStockAt } });
  const cost = String(formData.get("cost") ?? "").trim();
  if (cost) {
    const amount = money.parse(cost);
    await prisma.productCost.upsert({ where: { productId }, create: { productId, amount }, update: { amount } });
  }
  revalidatePath("/admin/low-stock");
}
