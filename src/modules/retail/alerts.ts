import { prisma } from "@/lib/prisma";
import { sendStaffEmail } from "@/lib/email";

export async function sendLowStockAlert(productIds: string[]) {
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { name: true, stock: true, lowStockAt: true },
  });
  const low = products.filter((p) => p.stock <= p.lowStockAt);
  if (low.length) await sendStaffEmail("Low stock alert", low.map((p) => `${p.name}: ${p.stock} left`).join("\n"));
}
