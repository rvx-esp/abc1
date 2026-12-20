import { prisma } from "@/lib/prisma";

/**
 * Make a product belong to exactly the selected collections.
 * Newly added products go to the front, so a fresh product shows first.
 * Not a server action: callers must already have checked the user's role.
 */
export async function syncProductCollections(productId: string, selectedIds: string[]) {
  const wanted = new Set(selectedIds);
  const all = await prisma.collection.findMany({
    select: { id: true, productIds: true, excludedIds: true },
  });

  const writes = all.flatMap((c) => {
    const has = c.productIds.includes(productId);
    if (wanted.has(c.id) && !has) {
      return [
        prisma.collection.update({
          where: { id: c.id },
          data: {
            productIds: [productId, ...c.productIds],
            excludedIds: c.excludedIds.filter((id) => id !== productId),
          },
        }),
      ];
    }
    if (!wanted.has(c.id) && has) {
      return [
        prisma.collection.update({
          where: { id: c.id },
          data: { productIds: c.productIds.filter((id) => id !== productId) },
        }),
      ];
    }
    return [];
  });

  if (writes.length > 0) await prisma.$transaction(writes);
}
