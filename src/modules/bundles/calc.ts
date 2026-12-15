export interface BundleRule { productIds: string[]; percent: number }
export interface BundleLine { productId: string; quantity: number; unitPriceCents: number }

/** Discount for every complete set in the cart. A unit counts towards one bundle only. */
export function bundleDiscountCents(lines: BundleLine[], bundles: BundleRule[]) {
  const left = new Map(lines.map((l) => [l.productId, l.quantity]));
  const price = new Map(lines.map((l) => [l.productId, l.unitPriceCents]));
  let total = 0;
  // Best percentage first, so overlapping offers favour the shopper.
  for (const bundle of [...bundles].sort((a, b) => b.percent - a.percent)) {
    const ids = [...new Set(bundle.productIds)];
    if (ids.length < 2) continue;
    const sets = Math.min(...ids.map((id) => left.get(id) ?? 0));
    if (sets < 1) continue;
    const setPrice = ids.reduce((sum, id) => sum + price.get(id)!, 0);
    total += Math.round((setPrice * sets * bundle.percent) / 100);
    ids.forEach((id) => left.set(id, left.get(id)! - sets));
  }
  return total;
}
