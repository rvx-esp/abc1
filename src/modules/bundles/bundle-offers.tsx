import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { getEffectivePriceCents } from "@/modules/checkout/lib/totals";

export async function BundleOffers({ productId }: { productId: string }) {
  const bundles = await prisma.bundle.findMany({ where: { isActive: true, productIds: { has: productId } } });
  if (!bundles.length) return null;
  const products = await prisma.product.findMany({
    where: { id: { in: bundles.flatMap((b) => b.productIds) }, isActive: true, stock: { gt: 0 } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));
  const now = new Date();

  return (
    <section className="mx-auto max-w-7xl px-4 py-6 space-y-3">
      {bundles.map((b) => {
        const items = b.productIds.map((id) => byId.get(id)).filter((p) => !!p);
        if (items.length !== b.productIds.length) return null;
        const total = items.reduce((sum, p) => sum + getEffectivePriceCents(p, now), 0) / 100;
        return (
          <div key={b.id} className="rounded-2xl border-2 border-dashed border-gray-300 p-4 text-sm">
            <h2 className="font-bold">{b.name}: save {b.percent}%</h2>
            <p className="mt-1">
              {items.map((p, i) => (
                <span key={p.id}>
                  {i > 0 && " + "}
                  <Link href={`/products/${p.slug}`} className="underline">{p.name}</Link>
                </span>
              ))}
            </p>
            <p className="mt-1"><s>{formatPrice(total)}</s> <strong>{formatPrice(total * (1 - b.percent / 100))}</strong></p>
            <p className="text-gray-500">Add all of them to your cart. The discount applies at checkout.</p>
          </div>
        );
      })}
    </section>
  );
}
