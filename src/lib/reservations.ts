import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

/**
 * Releases expired stock reservations back to `Product.stock`.
 * Deletes each expired row conditionally (`count === 1`) before incrementing
 * stock so concurrent requests cannot double-restore inventory.
 */
export async function releaseExpiredReservations(
  client: Prisma.TransactionClient = prisma,
  productIds?: string[],
  now: Date = new Date(),
): Promise<void> {
  const expired = await client.stockReservation.findMany({
    where: {
      expiresAt: { lt: now },
      ...(productIds && productIds.length > 0
        ? { productId: { in: productIds } }
        : {}),
    },
    select: { id: true, productId: true, quantity: true },
  });

  if (expired.length === 0) return;

  for (const reservation of expired) {
    const { count } = await client.stockReservation.deleteMany({
      where: { id: reservation.id, expiresAt: { lt: now } },
    });

    if (count === 1 && reservation.quantity > 0) {
      await client.product.update({
        where: { id: reservation.productId },
        data: { stock: { increment: reservation.quantity } },
      });
    }
  }
}
