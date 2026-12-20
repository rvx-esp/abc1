import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ensureDefaultCollections } from "@/modules/collections/actions";
import { resolveCollectionProducts } from "@/modules/collections/data";
import CollectionManager, {
  type ManagerCollection,
  type ManagerProduct,
} from "@/modules/collections/collection-manager";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = ["SUPER_ADMIN", "MANAGER", "CONTENT_EDITOR"];

export default async function CollectionsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || !ALLOWED_ROLES.includes(String(session.user.role))) redirect("/admin");

  await ensureDefaultCollections();

  const [rows, products] = await Promise.all([
    prisma.collection.findMany({ orderBy: [{ position: "asc" }, { createdAt: "asc" }] }),
    prisma.product.findMany({
      select: { id: true, name: true, image: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const collections: ManagerCollection[] = await Promise.all(
    rows.map(async (c) => {
      // For Top Selling: what the sales ranking adds on top of the pinned products.
      const shown = c.mode === "TOP_SELLING" ? await resolveCollectionProducts(c) : [];
      return {
        id: c.id,
        name: c.name,
        subtitle: c.subtitle,
        mode: c.mode === "TOP_SELLING" ? "TOP_SELLING" : "MANUAL",
        isActive: c.isActive,
        position: c.position,
        limit: c.limit,
        productIds: c.productIds,
        excludedIds: c.excludedIds,
        autoIds: shown.map((p) => p.id).filter((id) => !c.productIds.includes(id)),
      };
    }),
  );

  const managerProducts: ManagerProduct[] = products;

  return <CollectionManager collections={collections} products={managerProducts} />;
}
