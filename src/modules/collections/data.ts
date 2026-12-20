import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";
import type { Product } from "@/types/product";
import { logger } from "@/lib/logger";

export const COLLECTIONS_TAG = "collections";

export type HomeCollection = {
  id: string;
  name: string;
  subtitle: string;
  products: Product[];
};

type CollectionRow = {
  mode: string;
  limit: number;
  productIds: string[];
  excludedIds: string[];
};

const visibleProduct = () => ({
  isActive: true,
  OR: [{ scheduledAt: null }, { scheduledAt: { lte: new Date() } }],
});

/** Top sellers by units sold. Cancelled, failed and refunded orders are not counted. */
async function topSellingIds(skip: string[], take: number): Promise<string[]> {
  const grouped = await prisma.orderItem.groupBy({
    by: ["productId"],
    where: {
      productId: { notIn: skip },
      order: {
        status: { not: "CANCELLED" },
        paymentStatus: { notIn: ["FAILED", "REFUNDED"] },
      },
    },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take,
  });
  return grouped.map((g) => g.productId);
}

/** The products a collection shows right now, in display order. */
export async function resolveCollectionProducts(c: CollectionRow): Promise<Product[]> {
  const pinned = c.productIds.filter((id) => !c.excludedIds.includes(id));
  let ids = pinned;

  if (c.mode === "TOP_SELLING") {
    // Ask for extra rows, because some may turn out to be hidden products.
    const auto = await topSellingIds([...c.excludedIds, ...pinned], c.limit + 10);
    ids = [...pinned, ...auto];
  }
  if (ids.length === 0) return [];

  const rows = await prisma.product.findMany({
    where: { id: { in: ids }, ...visibleProduct() },
    include: { category: true },
  });
  const byId = new Map(rows.map((p) => [p.id, p]));
  return ids
    .flatMap((id) => {
      const p = byId.get(id);
      return p ? [p as unknown as Product] : [];
    })
    .slice(0, c.limit);
}

async function loadHomeCollections(): Promise<HomeCollection[]> {
  const collections = await prisma.collection.findMany({
    where: { isActive: true },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  const resolved = await Promise.all(
    collections.map(async (c) => ({
      id: c.id,
      name: c.name,
      subtitle: c.subtitle,
      products: await resolveCollectionProducts(c),
    })),
  );
  // An empty collection is simply not shown on the homepage.
  return resolved.filter((c) => c.products.length > 0);
}

// A missing table (database not updated yet) must never break the homepage or the build.
async function loadHomeCollectionsSafe(): Promise<HomeCollection[]> {
  try {
    return await loadHomeCollections();
  } catch (error) {
    logger.error("Load Home Collections Error:", error);
    return [];
  }
}

export const getHomeCollections = unstable_cache(loadHomeCollectionsSafe, ["home-collections"], {
  revalidate: 60,
  tags: [COLLECTIONS_TAG, "products"],
});

/** True once the staff has set up at least one collection. Until then the homepage keeps its old "latest 10" row. */
export const hasCollections = unstable_cache(
  async () => {
    try {
      return (await prisma.collection.count()) > 0;
    } catch (error) {
      logger.error("Has Collections Error:", error);
      return false;
    }
  },
  ["has-collections"],
  { revalidate: 60, tags: [COLLECTIONS_TAG] },
);
