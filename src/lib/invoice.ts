import { formatPrice } from "./utils";
import { escapeHtml } from "./validation";

export interface InvoiceData {
  orderNumber: string;
  date: Date;
  name: string;
  phone: string;
  address: string;
  email: string | null;
  paymentMethod: string;
  paymentStatus: string;
  transactionId?: string | null;
  items: { name: string; quantity: number; price: number }[];
  discount: number;
  shipping: number;
  tax: number;
  total: number;
}

const METHODS: Record<string, string> = { COD: "Cash on Delivery", STRIPE: "Card", BKASH: "bKash", NAGAD: "Nagad" };

/** One template for both the printable page and the order email (table layout, inline styles). */
export function invoiceHtml(o: InvoiceData, logoSrc: string, extra = "") {
  const subtotal = o.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const e = escapeHtml;
  const cell = "padding:10px 8px;border-bottom:1px solid #e3e5ea;";
  const rows = o.items
    .map(
      (i) => `<tr><td style="${cell}">${e(i.name)}</td><td style="${cell}text-align:center;">${i.quantity}</td><td style="${cell}text-align:right;white-space:nowrap;">${formatPrice(i.price)}</td><td style="${cell}text-align:right;white-space:nowrap;">${formatPrice(i.price * i.quantity)}</td></tr>`,
    )
    .join("");
  const line = (label: string, value: string, style = "") =>
    `<tr><td style="padding:4px 8px;text-align:right;${style}">${label}</td><td style="padding:4px 8px;text-align:right;white-space:nowrap;width:130px;${style}">${value}</td></tr>`;
  const stripes = `<div style="height:10px;background:#0b0c14;background-image:repeating-linear-gradient(135deg,#0b0c14 0 26px,#ffffff 26px 34px,#0b0c14 34px 46px,#ffffff 46px 54px,#0b0c14 54px 2000px);"></div>`;

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Invoice ${e(o.orderNumber)}</title>
<style>@media print{.no-print{display:none}body{background:#fff!important}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head>
<body style="margin:0;padding:16px 8px;background:#f9fafc;color:#16171f;font-family:'Segoe UI',Inter,Arial,sans-serif;font-size:13px;">
<div style="max-width:720px;margin:0 auto;background:#fff;border:1px solid #dadce3;border-radius:14px;overflow:hidden;">
${stripes}
<div style="padding:24px 5%;">
<table width="100%" cellpadding="0" cellspacing="0"><tr>
<td><img src="${logoSrc}" alt="GAMZKIT" width="180" style="max-width:100%;"><div style="margin-top:6px;color:#666a77;">Esports Accessories &amp; Gadgets</div></td>
<td style="text-align:right;vertical-align:top;"><div style="font-size:26px;font-weight:800;letter-spacing:3px;">INVOICE</div>#${e(o.orderNumber)}<br>${o.date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Dhaka" })}</td>
</tr></table>
<table width="100%" cellpadding="0" cellspacing="0" style="margin:22px 0;"><tr>
<td style="vertical-align:top;width:55%;line-height:1.6;"><strong>Bill to</strong><br>${e(o.name)}<br>${e(o.phone)}<br>${e(o.address)}${o.email ? `<br>${e(o.email)}` : ""}</td>
<td style="vertical-align:top;text-align:right;line-height:1.6;"><strong>Payment</strong><br>${METHODS[o.paymentMethod] ?? e(o.paymentMethod)}<br>Status: <strong>${e(o.paymentStatus)}</strong>${o.transactionId ? `<br>TrxID: ${e(o.transactionId)}` : ""}</td>
</tr></table>
<table width="100%" cellpadding="0" cellspacing="0"><tr style="background:#0b0c14;color:#fff;text-align:left;">
<th style="padding:9px 8px;">Item</th><th style="padding:9px 8px;">Qty</th><th style="padding:9px 8px;text-align:right;">Price</th><th style="padding:9px 8px;text-align:right;">Amount</th></tr>${rows}</table>
<table width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px;">
${line("Subtotal", formatPrice(subtotal))}
${o.discount ? line("Discount", "-" + formatPrice(o.discount)) : ""}
${line("Shipping", formatPrice(o.shipping))}
${o.tax ? line("Tax", formatPrice(o.tax)) : ""}
${line("Total", formatPrice(o.total), "font-size:18px;font-weight:800;border-top:2px solid #0b0c14;")}
</table>
<p style="margin:26px 0 0;text-align:center;color:#666a77;">Thank you for shopping with GAMZKIT.<br>facebook.com/gamzkit &bull; WhatsApp +8801581909709</p>
<p style="text-align:center;letter-spacing:4px;font-size:10px;color:#4a4d5a;">PLAY &bull; SHOP &bull; ENJOY</p>
${extra}
</div>
${stripes}
</div></body></html>`;
}
