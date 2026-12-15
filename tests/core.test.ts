import { averageCost, profit } from "../src/modules/retail/calc";
import { bundleDiscountCents } from "../src/modules/bundles/calc";
import { parseAttribution, roi } from "../src/modules/analytics/attribution";
import { jsonLd, productSchema } from "../src/lib/seo";
import { test } from "node:test";
import assert from "node:assert/strict";
import { BD_PHONE, TRX_ID, normalizePhone, escapeHtml } from "../src/lib/validation";
import { invoiceHtml } from "../src/lib/invoice";
import { canReturn } from "../src/modules/returns/policy";
import { isValidToken, unsubscribeToken } from "../src/modules/newsletter/token";

test("Bangladeshi phone numbers", () => {
  assert.ok(BD_PHONE.test(normalizePhone("+880 1712-345678")));
  assert.ok(!BD_PHONE.test("5552345678"));
});

test("transaction id format", () => {
  assert.ok(TRX_ID.test("9AB7CD12EF"));
  assert.ok(!TRX_ID.test("abc"));
});

test("invoice totals and escaping", () => {
  const html = invoiceHtml(
    { orderNumber: "IG1", date: new Date(), name: "<script>", phone: "01712345678", address: "Dhaka", email: null,
      paymentMethod: "BKASH", paymentStatus: "PENDING", items: [{ name: "Sleeve", quantity: 2, price: 150 }],
      discount: 0, shipping: 60, tax: 0, total: 360 },
    "logo.png",
  );
  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("360.00৳"));
  assert.equal(escapeHtml('"'), "&#34;");
});

test("7 day return window", () => {
  const day = 86_400_000;
  assert.ok(canReturn({ status: "DELIVERED", deliveredAt: new Date(Date.now() - day) }));
  assert.ok(!canReturn({ status: "DELIVERED", deliveredAt: new Date(Date.now() - 8 * day) }));
  assert.ok(!canReturn({ status: "SHIPPED", deliveredAt: null }));
});

test("unsubscribe token", () => {
  process.env.BETTER_AUTH_SECRET = "test-secret";
  assert.ok(isValidToken("a@b.co", unsubscribeToken("a@b.co")));
  assert.ok(!isValidToken("x@b.co", unsubscribeToken("a@b.co")));
});

test("average cost and profit", () => {
  assert.equal(averageCost(10, 100, 10, 200), 150);
  assert.equal(averageCost(5, null, 10, 200), 200);
  assert.deepEqual(profit({ sales: 1000, tax: 0, refunds: 100, cost: 400, expenses: 600 }), { revenue: 900, gross: 500, net: -100 });
});

test("bundle discount needs a full set and never reuses units", () => {
  const lines = [{ productId: "a", quantity: 2, unitPriceCents: 1000 }, { productId: "b", quantity: 1, unitPriceCents: 500 }];
  assert.equal(bundleDiscountCents(lines, [{ productIds: ["a", "b"], percent: 10 }, { productIds: ["a", "b"], percent: 5 }]), 150);
  assert.equal(bundleDiscountCents(lines, [{ productIds: ["a", "c"], percent: 10 }]), 0);
});

test("attribution cookie and marketing ROI", () => {
  assert.deepEqual(parseAttribution("abc%7CFacebook%7Cwinter"), { visitorId: "abc", source: "facebook", campaign: "winter" });
  assert.equal(parseAttribution("%E0%A4%A"), null);
  assert.deepEqual(roi({ revenue: 3000, cost: 1000, spend: 1000 }), { roas: 3, percent: 100 });
  assert.equal(roi({ revenue: 1, cost: 0, spend: 0 }), null);
});

test("product structured data", () => {
  const base = { name: "</script>", slug: "x", description: "d", images: [], sku: null, brand: null, price: 150, stock: 0, rating: null, reviews: 0 };
  const data = productSchema(base);
  assert.equal(data.offers.priceCurrency, "BDT");
  assert.ok(data.offers.availability.endsWith("OutOfStock"));
  assert.ok(!("aggregateRating" in data));
  assert.ok(!jsonLd(data).includes("</script>"));
});
