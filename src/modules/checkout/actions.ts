"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { authRatelimit } from "@/lib/ratelimit";
import { BD_PHONE, TRX_ID, normalizePhone } from "@/lib/validation";
import { isValidDistrict } from "@/lib/bd-districts";
import { sendLowStockAlert } from "@/modules/retail/alerts";
import { COOKIE, parseAttribution } from "@/modules/analytics/attribution";
import { cookies } from "next/headers";
import { headers } from "next/headers";
import { z } from "zod";
import { randomBytes } from "crypto";
import { logger } from "@/lib/logger";
import { sendOrderInvoiceEmail } from "@/lib/email";
import { stripe } from "@/lib/stripe-server";
import { createPaidOrRequestedOrder } from "./lib/create-order";
import { computeOrderTotals, TotalsError } from "./lib/totals";

interface CartItemInput {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string | null;
}

type PaymentMethodInput = "cod" | "stripe" | "bkash" | "nagad";

export async function generateOrderNumber() {
  const year = new Date().getFullYear().toString().slice(-2);
  const random = randomBytes(6).toString("hex").toUpperCase();
  return `GK${year}${random}`;
}

interface PlaceOrderFormData {
  fullName: string;
  phone: string;
  address: string;
  district: string;
}

const placeOrderSchema = z.object({
  fullName: z.string().min(2),
  phone: z
    .string()
    .transform(normalizePhone)
    .pipe(z.string().regex(BD_PHONE, "Valid Bangladeshi mobile number required")),
  address: z.string().min(10),
  district: z.string().refine(isValidDistrict, "Please select your district"),
});

const cartItemsSchema = z
  .array(
    z
      .object({
        id: z.string().min(1),
        quantity: z.number().int().positive().max(99),
      })
      .strip(),
  )
  .min(1)
  .max(100);

// --- Coupon Validation ---
export async function validateCoupon(code: string) {
  try {
    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon) {
      return { success: false, message: "Invalid coupon code" };
    }

    if (!coupon.isActive) {
      return { success: false, message: "This coupon is no longer active" };
    }

    if (coupon.expiresAt < new Date()) {
      return { success: false, message: "This coupon has expired" };
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      return { success: false, message: "Coupon usage limit reached" };
    }

    return {
      success: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
      },
    };
  } catch (error) {
    logger.error("Coupon Validation Error", error);
    return { success: false, message: "Failed to validate coupon" };
  }
}

export async function placeOrder(
  formData: PlaceOrderFormData,
  cartItems: CartItemInput[],
  paymentMethod: PaymentMethodInput,
  paymentIntentId?: string,
  couponCode?: string,
  transactionId?: string,
) {
  try {
    const validatedForm = placeOrderSchema.parse(formData);
    const validatedCartItems = cartItemsSchema.parse(cartItems);

    const session = await auth.api.getSession({
      headers: await headers(),
    });

    const user = session?.user;

    // Limit COD only: a Stripe customer has already paid by this point.
    if (paymentMethod !== "stripe") {
      let allowed = true;
      try {
        const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
        allowed = (await authRatelimit.limit(`cod:${ip}`)).success;
      } catch {
        // Upstash not configured
      }
      if (!allowed) throw new Error("Too many orders. Please try again in a few minutes.");
    }

    const totals = await computeOrderTotals({
      items: validatedCartItems,
      couponCode,
      district: validatedForm.district,
      userId: user?.id ?? null,
    });

    const dbPaymentMethod = z
      .enum(["cod", "stripe", "bkash", "nagad"])
      .transform((m) => m.toUpperCase() as "COD" | "STRIPE" | "BKASH" | "NAGAD")
      .parse(paymentMethod);

    // Send Money: recorded as PENDING until an admin checks the Transaction ID.
    let trxId: string | null = null;
    if (dbPaymentMethod === "BKASH" || dbPaymentMethod === "NAGAD") {
      const enabled = process.env[`NEXT_PUBLIC_${dbPaymentMethod}_NUMBER`];
      trxId = (transactionId ?? "").trim().toUpperCase();
      if (!enabled || !TRX_ID.test(trxId)) throw new Error("Enter a valid Transaction ID");
      if (await prisma.order.findUnique({ where: { transactionId: trxId }, select: { id: true } })) {
        throw new Error("This Transaction ID has already been used");
      }
    }
    let isPaid = false;

    if (dbPaymentMethod === "STRIPE") {
      if (!paymentIntentId) {
        throw new Error("Missing payment intent");
      }
      if (!process.env.STRIPE_SECRET_KEY) {
        throw new Error("Stripe is not configured");
      }

      const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

      if (
        paymentIntent.status !== "succeeded" ||
        paymentIntent.amount !== totals.totalCents ||
        paymentIntent.currency !== "bdt"
      ) {
        throw new Error("Payment verification failed");
      }

      isPaid = true;
    }

    const result = await createPaidOrRequestedOrder({
      customer: {
        name: validatedForm.fullName,
        phone: validatedForm.phone,
        // District is kept in the address text so no DB migration is needed.
        address: `${validatedForm.address}, ${validatedForm.district}`,
        // No email field at checkout: logged-in customers still get the invoice
        // on their account email, guests simply get none.
        email: user?.email ?? null,
      },
      userId: user?.id ?? null,
      totals,
      paymentMethod: dbPaymentMethod,
      transactionId: trxId,
      isPaid,
      paymentIntentId: paymentIntentId ?? null,
    });

    if (result.created) {
      // Remember which campaign led to this order. Never fail the order over it.
      try {
        const who = parseAttribution((await cookies()).get(COOKIE)?.value);
        if (who) {
          const order = await prisma.order.findUnique({ where: { orderNumber: result.orderNumber }, select: { id: true } });
          if (order) await prisma.orderAttribution.create({ data: { orderId: order.id, ...who } });
        }
      } catch (err) {
        logger.error("Attribution failed", err);
      }

      sendLowStockAlert(totals.lineItems.map((l) => l.productId)).catch((err) =>
        logger.error("Low stock alert failed", err),
      );
    }

    if (result.email && result.created) {
      prisma.order
        .findUnique({ where: { orderNumber: result.orderNumber }, include: { items: true } })
        .then((o) =>
          o?.email
            ? sendOrderInvoiceEmail(o.email, {
                ...o,
                date: o.createdAt,
                discount: o.discountAmount,
                shipping: o.shippingAmount,
                tax: o.taxAmount,
                total: o.totalAmount,
              })
            : false,
        )
        .catch((err) => logger.error("Async invoice email failed", err));
    }

    return { success: true, orderId: result.orderNumber };
  } catch (error) {
    if (error instanceof TotalsError) {
      logger.error("Order totals rejected", error);
      return { success: false, error: error.message };
    }

    const errorMessage =
      error instanceof Error ? error.message : "Failed to place order";
    logger.error("Order Error", error);
    return { success: false, error: errorMessage };
  }
}

export async function saveCheckoutAddress(data: {
  fullName: string;
  phone: string;
  address: string;
  district?: string;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });
    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const count = await prisma.address.count({
      where: { userId: session.user.id },
    });

    await prisma.address.create({
      data: {
        userId: session.user.id,
        name: data.fullName,
        phone: data.phone,
        street: data.address,
        city: data.district || "-",
        zip: "-",
        country: "Bangladesh",
        isDefault: count === 0,
        type: "HOME",
      },
    });

    return { success: true };
  } catch (error) {
    logger.error("Failed to save checkout address", error);
    return { success: false, error: "Failed to save address" };
  }
}