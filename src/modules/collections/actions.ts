"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { createAuditLog } from "@/modules/admin/actions/audit-actions";
import { logger } from "@/lib/logger";
import { COLLECTIONS_TAG } from "./data";

const ALLOWED_ROLES = ["SUPER_ADMIN", "MANAGER", "CONTENT_EDITOR"];

async function requireStaff() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user || !ALLOWED_ROLES.includes(String(session.user.role))) {
    throw new Error("Unauthorized");
  }
  return session;
}

function refresh() {
  updateTag(COLLECTIONS_TAG);
  revalidatePath("/");
  revalidatePath("/admin/collections");
}

const collectionSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60),
  subtitle: z.string().trim().max(160).default(""),
  mode: z.enum(["MANUAL", "TOP_SELLING"]).default("MANUAL"),
  isActive: z.boolean().default(true),
  position: z.coerce.number().int().min(0).max(999).default(0),
  limit: z.coerce.number().int().min(1).max(30).default(10),
});

export type CollectionInput = z.input<typeof collectionSchema>;

/** Name + mode of every collection, for the product form's checkboxes. */
export async function getCollectionOptions() {
  await requireStaff();
  return prisma.collection.findMany({
    select: { id: true, name: true, mode: true },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
}

/** Ids of the collections a product is in (picked by hand or pinned). */
export async function getProductCollectionIds(productId: string) {
  await requireStaff();
  const rows = await prisma.collection.findMany({
    where: { productIds: { has: productId } },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

/** First visit: create the four starter sections. New Arrivals starts with today's latest 10 so the homepage does not change. */
export async function ensureDefaultCollections() {
  await requireStaff();
  if ((await prisma.collection.count()) > 0) return;

  const latest = await prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: { id: true },
  });

  await prisma.collection.createMany({
    data: [
      {
        name: "New Arrivals",
        subtitle: "Explore the latest high-performance peripherals and gear",
        position: 0,
        productIds: latest.map((p) => p.id),
      },
      { name: "Top Selling", subtitle: "Our customers' favourites", mode: "TOP_SELLING", position: 1 },
      { name: "Trending", subtitle: "What gamers are buying right now", position: 2 },
      { name: "Winter Sale", subtitle: "Limited-time winter offers", position: 3 },
    ],
  });
  refresh();
}

export async function createCollection(input: CollectionInput) {
  try {
    const session = await requireStaff();
    const data = collectionSchema.parse(input);
    const last = await prisma.collection.aggregate({ _max: { position: true } });
    const created = await prisma.collection.create({
      data: { ...data, position: (last._max.position ?? -1) + 1 },
    });
    await createAuditLog({
      adminId: session.user.id,
      action: "COLLECTION_CREATE",
      entityType: "COLLECTION",
      entityId: created.id,
      details: `Created homepage collection "${created.name}"`,
    });
    refresh();
    return { success: true as const, id: created.id };
  } catch (error) {
    logger.error("Create Collection Error:", error);
    return { success: false as const, message: "Could not create the collection" };
  }
}

export async function updateCollection(id: string, input: CollectionInput) {
  try {
    const session = await requireStaff();
    const data = collectionSchema.parse(input);
    await prisma.collection.update({ where: { id }, data });
    await createAuditLog({
      adminId: session.user.id,
      action: "COLLECTION_UPDATE",
      entityType: "COLLECTION",
      entityId: id,
      details: `Updated homepage collection "${data.name}"`,
    });
    refresh();
    return { success: true as const };
  } catch (error) {
    logger.error("Update Collection Error:", error);
    return { success: false as const, message: "Could not save the collection" };
  }
}

export async function deleteCollection(id: string) {
  try {
    const session = await requireStaff();
    const gone = await prisma.collection.delete({ where: { id } });
    await createAuditLog({
      adminId: session.user.id,
      action: "COLLECTION_DELETE",
      entityType: "COLLECTION",
      entityId: id,
      details: `Deleted homepage collection "${gone.name}"`,
    });
    refresh();
    return { success: true as const };
  } catch (error) {
    logger.error("Delete Collection Error:", error);
    return { success: false as const, message: "Could not delete the collection" };
  }
}

const listSchema = z.array(z.string().min(1)).max(500);

/**
 * Replace the product lists of one collection.
 * productIds: picked by hand (display order), or pinned first for Top Selling.
 * excludedIds: only used by Top Selling, products that must never appear.
 */
export async function setCollectionProducts(id: string, productIds: string[], excludedIds: string[] = []) {
  try {
    const session = await requireStaff();
    const picked = [...new Set(listSchema.parse(productIds))];
    const excluded = [...new Set(listSchema.parse(excludedIds))].filter((x) => !picked.includes(x));
    const c = await prisma.collection.update({
      where: { id },
      data: { productIds: picked, excludedIds: excluded },
    });
    await createAuditLog({
      adminId: session.user.id,
      action: "COLLECTION_PRODUCTS",
      entityType: "COLLECTION",
      entityId: id,
      details: `Collection "${c.name}" now has ${picked.length} chosen and ${excluded.length} hidden products`,
    });
    refresh();
    return { success: true as const };
  } catch (error) {
    logger.error("Set Collection Products Error:", error);
    return { success: false as const, message: "Could not save the products" };
  }
}
