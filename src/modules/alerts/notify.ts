import { prisma } from "@/lib/prisma";
import { logger } from "@/lib/logger";
import { sendBackInStockEmail } from "@/lib/email";

/** Emails people waiting for products that have stock again. Safe to call after any stock change. */
export async function notifyBackInStock() {
  try {
    if (!process.env.RESEND_API_KEY) return 0;
    const waiting = await prisma.stockAlert.findMany({
      where: { product: { stock: { gt: 0 }, isActive: true } },
      include: { product: { select: { name: true, slug: true } } },
      take: 50,
    });
    let sent = 0;
    for (const alert of waiting) {
      // Claim first so two calls cannot send the same alert twice.
      const { count } = await prisma.stockAlert.deleteMany({ where: { id: alert.id } });
      if (!count) continue;
      if (await sendBackInStockEmail(alert.email, alert.product)) sent++;
      else await prisma.stockAlert.create({ data: { productId: alert.productId, email: alert.email } });
    }
    return sent;
  } catch (error) {
    logger.error("Back in stock alerts failed", error);
    return 0;
  }
}
