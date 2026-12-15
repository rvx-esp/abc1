import Link from "next/link";
import { prisma } from "@/lib/prisma";

export async function VariantPicker({ productId, group }: { productId: string; group: string | null }) {
  if (!group) return null;
  const options = await prisma.product.findMany({
    where: { variantGroup: group, isActive: true, OR: [{ scheduledAt: null }, { scheduledAt: { lte: new Date() } }] },
    select: { id: true, slug: true, name: true, variantLabel: true, stock: true },
    orderBy: { variantLabel: "asc" },
  });
  if (options.length < 2) return null;

  return (
    <nav aria-label="Product options" className="mx-auto max-w-7xl px-4 py-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="font-semibold">Options:</span>
      {options.map((o) => (
        <Link
          key={o.id}
          href={`/products/${o.slug}`}
          aria-current={o.id === productId ? "page" : undefined}
          className={`rounded-lg border px-4 py-2 ${o.id === productId ? "border-gray-900 font-bold" : "border-gray-200"} ${o.stock < 1 ? "opacity-50" : ""}`}
        >
          {o.variantLabel || o.name}
          {o.stock < 1 && " (sold out)"}
        </Link>
      ))}
    </nav>
  );
}
