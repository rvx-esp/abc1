import { logger } from "./logger";
import { unsubscribeToken } from "@/modules/newsletter/token";
import { invoiceHtml, type InvoiceData } from "./invoice";
import { escapeHtml } from "./validation";
import { otpEmailHtml } from "./otp-email";
import { EMAIL_ASSETS } from "./email-assets";

const FROM = {
  orders: () => process.env.EMAIL_FROM_ORDERS || "GamzKit <orders@gamzkit.com>",
  support: () => process.env.EMAIL_FROM_SUPPORT || "GamzKit <support@gamzkit.com>",
};

async function deliver(mail: {
  from: string; to: string; subject: string; html: string;
  reply_to?: string;
  attachments?: { filename: string; content: string; content_id: string }[];
}) {
  if (!process.env.RESEND_API_KEY) {
    logger.warn(`[Email] RESEND_API_KEY not set, not sent: ${mail.subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({ ...mail, to: [mail.to] }),
    });
    if (!res.ok) logger.error(`[Email] Resend rejected (${res.status}): ${await res.text()}`);
    return res.ok;
  } catch (error) {
    logger.error("[Email] Send failed", error);
    return false;
  }
}

export const OTP_LENGTH = 6;
export const OTP_MINUTES = 5;

export function sendPasswordResetOtp(to: string, otp: string) {
  if (!process.env.RESEND_API_KEY && process.env.NODE_ENV !== "production") {
    console.log(`[DEV] Password reset OTP for ${to}: ${otp}`);
  }
  const html = otpEmailHtml(otp, OTP_MINUTES);
  return deliver({
    from: FROM.support(),
    to,
    subject: "Your GAMZKIT password reset OTP",
    html,
    attachments: Object.entries(EMAIL_ASSETS)
      .filter(([name]) => html.includes(`cid:${name}"`))
      .map(([name, content]) => ({ filename: `${name}.png`, content, content_id: name })),
  });
}

export async function sendContactEmail(m: { name: string; email: string; subject: string; message: string }) {
  const to = process.env.SUPPORT_INBOX;
  if (!to) return false;
  return deliver({
    from: FROM.support(),
    to,
    reply_to: m.email,
    subject: `[Contact] ${m.subject || m.name}`,
    html: `<p><b>${escapeHtml(m.name)}</b> (${escapeHtml(m.email)})</p><p style="white-space:pre-wrap">${escapeHtml(m.message)}</p>`,
  });
}

export function sendOrderInvoiceEmail(toEmail: string, order: InvoiceData) {
  if (!toEmail) return Promise.resolve(false);
  return deliver({
    from: FROM.orders(),
    to: toEmail,
    subject: `Your GAMZKIT invoice #${order.orderNumber}`,
    html: invoiceHtml(order, "cid:footlogo"),
    attachments: [{ filename: "logo.png", content: EMAIL_ASSETS.footlogo, content_id: "footlogo" }],
  });
}

export async function sendNewsletter(subscribers: string[], subject: string, message: string) {
  const site = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000";
  const from = process.env.EMAIL_FROM_NEWS || "GamzKit <news@gamzkit.com>";
  let sent = 0;
  // Resend's batch endpoint accepts up to 100 messages per call.
  for (let i = 0; i < subscribers.length; i += 100) {
    const batch = subscribers.slice(i, i + 100).map((to) => {
      const link = `${site}/api/unsubscribe?email=${encodeURIComponent(to)}&token=${unsubscribeToken(to)}`;
      return {
        from,
        to: [to],
        subject,
        html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;"><h2>GAMZKIT</h2><p style="white-space:pre-wrap;">${escapeHtml(message)}</p><p><a href="${site}/products">Shop now</a></p><hr><p style="font-size:12px;color:#777;"><a href="${escapeHtml(link)}">Unsubscribe</a></p></div>`,
      };
    });
    const res = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.RESEND_API_KEY}` },
      body: JSON.stringify(batch),
    }).catch(() => null);
    if (res?.ok) sent += batch.length;
    else logger.error(`[Newsletter] batch failed: ${res?.status}`);
  }
  return sent;
}

export async function sendStaffEmail(subject: string, text: string) {
  const to = process.env.SUPPORT_INBOX;
  if (!to) return false;
  return deliver({ from: FROM.support(), to, subject, html: `<p style="white-space:pre-wrap">${escapeHtml(text)}</p>` });
}

export function sendBackInStockEmail(to: string, product: { name: string; slug: string }) {
  const site = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000";
  return deliver({
    from: FROM.orders(),
    to,
    subject: `Back in stock: ${product.name}`,
    html: `<p><strong>${escapeHtml(product.name)}</strong> is available again.</p><p><a href="${site}/products/${encodeURIComponent(product.slug)}">Buy now</a></p><p style="font-size:12px;color:#777">You asked us for this one-time alert.</p>`,
  });
}
