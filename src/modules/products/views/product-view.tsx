import { prisma } from "@/lib/prisma";
import { Product } from "@/types/product";
import ProductCatalog from "../components/product-catalog";
import { Prisma } from "@prisma/client";
import ProductFilters from "../components/product-filters";
import MobileFilters from "../components/mobile-filters";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { redirect } from "next/navigation";

interface ProductViewProps {
  filters?: {
    q?: string;
    category?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
    stock?: string;
    sale?: string;
    rating?: string;
  };
  showFilters?: boolean;
}

export default async function ProductView({
  filters = {},
  showFilters = true,
}: ProductViewProps) {
  const { q, category, brand, minPrice, maxPrice, sort } = filters;

  const PAGE_SIZE = 24;
  const page = Math.min(Math.max(Number(filters.page) || 1, 1), 1000);
  const skip = (page - 1) * PAGE_SIZE;

  // Fetch unique categories and brands for filters
  const [categories, uniqueBrands] = await Promise.all([
    prisma.category.findMany({ select: { id: true, name: true } }),
    prisma.product.findMany({
      select: { brand: true },
      distinct: ["brand"],
      where: { brand: { not: null } },
    }),
  ]);

  const brands = uniqueBrands.map((b: { brand: string | null }) => b.brand as string).filter(Boolean);

  const inStock = filters.stock === "in";
  const onSale = filters.sale === "1";
  const minRating = [1, 2, 3, 4].includes(Number(filters.rating)) ? Number(filters.rating) : 0;
  const ratedIds = minRating
    ? (
        await prisma.review.groupBy({
          by: ["productId"],
          where: { status: "APPROVED" },
          having: { rating: { _avg: { gte: minRating } } },
        })
      ).map((r) => r.productId)
    : null;

  // Build Prisma query where clause
  const where: Prisma.ProductWhereInput = {
    AND: [
      q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { sku: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { brand: { contains: q, mode: "insensitive" } },
            ],
          }
        : {},
      category
        ? {
            category: {
              OR: [
                { slug: { equals: category, mode: "insensitive" } },
                { name: { equals: category, mode: "insensitive" } },
              ],
            },
          }
        : {},
      brand ? { brand: brand } : {},
      minPrice || maxPrice
        ? {
            price: {
              ...(minPrice ? { gte: parseFloat(minPrice) } : {}),
              ...(maxPrice ? { lte: parseFloat(maxPrice) } : {}),
            },
          }
        : {},
      inStock ? { stock: { gt: 0 } } : {},
      onSale ? { isOnSale: true, OR: [{ saleEndDate: null }, { saleEndDate: { gt: new Date() } }] } : {},
      ratedIds ? { id: { in: ratedIds } } : {},
      { isActive: true },
      {
        OR: [{ scheduledAt: null }, { scheduledAt: { lte: new Date() } }],
      },
    ],
  };

  // Build Prisma query orderBy
  let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: "desc" };
  if (sort === "price_asc") orderBy = { price: "asc" };
  if (sort === "price_desc") orderBy = { price: "desc" };

  // Fetch filtered products
  let products: Product[] = [];

  if (q) {
    try {
      // Fuzzy matching with Postgres similarity
      // We use raw SQL to leverage pg_trgm similarity scores for ranking and typo tolerance.
      products = await prisma.$queryRaw<Product[]>(Prisma.sql`
        SELECT 
          p.*,
          c.id as "categoryId",
          c.name as "categoryName"
        FROM products p
        LEFT JOIN "Category" c ON p."categoryId" = c.id
        WHERE (
          similarity(p.name, ${q}) > 0.15
          OR p.name ILIKE ${"%" + q + "%"}
          OR p.description ILIKE ${"%" + q + "%"}
          OR p.sku ILIKE ${"%" + q + "%"}
          OR p.brand ILIKE ${"%" + q + "%"}
        )
        AND p."isActive" = true
        AND (p."scheduledAt" IS NULL OR p."scheduledAt" <= NOW())
        ${category ? Prisma.sql`AND (LOWER(c.slug) = LOWER(${category}) OR LOWER(c.name) = LOWER(${category}))` : Prisma.empty}
        ${brand ? Prisma.sql`AND p.brand = ${brand}` : Prisma.empty}
        ${minPrice ? Prisma.sql`AND p.price >= ${parseFloat(minPrice)}` : Prisma.empty}
        ${maxPrice ? Prisma.sql`AND p.price <= ${parseFloat(maxPrice)}` : Prisma.empty}
        ${inStock ? Prisma.sql`AND p.stock > 0` : Prisma.empty}
        ${onSale ? Prisma.sql`AND p."isOnSale" = true AND (p."saleEndDate" IS NULL OR p."saleEndDate" > NOW())` : Prisma.empty}
        ${ratedIds ? Prisma.sql`AND p.id = ANY(${ratedIds})` : Prisma.empty}
        ORDER BY similarity(p.name, ${q}) DESC
        LIMIT ${PAGE_SIZE + 1} OFFSET ${skip}
      `);
      
      type RawProductResult = Product & { categoryId?: string; categoryName?: string };

      // Manually attach category object if needed for the ProductCard
      products = (products as RawProductResult[]).map(p => ({
        ...p,
        category: p.categoryName ? { id: p.categoryId!, name: p.categoryName } : null
      })) as Product[];
    } catch {
      // Fallback to standard Prisma search query if raw query or similarity extension fails
      products = (await prisma.product.findMany({
        where,
        orderBy,
        include: {
          category: true,
        },
        skip,
        take: PAGE_SIZE + 1,
      })) as unknown as Product[];
    }
  } else {
    products = (await prisma.product.findMany({
      where,
      orderBy,
      include: {
        category: true,
      },
      skip,
      take: PAGE_SIZE + 1,
    })) as unknown as Product[];
  }

  // One extra row is fetched to know whether there is a next page.
  const hasNext = products.length > PAGE_SIZE;
  products = products.slice(0, PAGE_SIZE);
  const pageHref = (n: number) =>
    `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(filters).filter(([, v]) => typeof v === "string" && v)), page: String(n) } as Record<string, string>)}`;

  // A filter change can leave the URL on a page that no longer exists.
  if (page > 1 && products.length === 0) redirect(pageHref(1));

  // Attach approved review stats & handle rating sort
  const productIds = products.map((p) => p.id);
  if (productIds.length > 0) {
    const reviewStats = await prisma.review.groupBy({
      by: ["productId"],
      where: { productId: { in: productIds }, status: "APPROVED" },
      _avg: { rating: true },
      _count: { rating: true },
    });
    const statsMap = new Map(
      reviewStats.map((s) => [
        s.productId,
        {
          averageRating: s._avg.rating || 0,
          totalReviews: s._count.rating || 0,
        },
      ])
    );
    products = products.map((p) => {
      const stats = statsMap.get(p.id);
      return {
        ...p,
        averageRating: stats ? Number(stats.averageRating.toFixed(1)) : 0,
        totalReviews: stats ? stats.totalReviews : 0,
      };
    });

    if (sort === "rating") {
      products.sort(
        (a, b) =>
          ((b.averageRating || 0) - (a.averageRating || 0)) ||
          ((b.totalReviews || 0) - (a.totalReviews || 0))
      );
    }
  }

  return (
    <div className="bg-[#fcfcff] min-h-screen">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          {/* --- SIDEBAR: FILTERS (Desktop) --- */}
          {showFilters && (
            <>
              <aside className="hidden lg:block w-80 lg:sticky lg:top-24">
                <div className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-2xl shadow-gray-200/40">
                  <ProductFilters categories={categories} brands={brands} />
                </div>
              </aside>
              <MobileFilters categories={categories} brands={brands} />
            </>
          )}

          {/* --- MAIN CONTENT: GRID --- */}
          <main className={cn("flex-1 w-full", !showFilters && "mx-auto")}>
            {/* Plain GET form, so it works without JavaScript and keeps the other filters. */}
            <form className="mb-6 flex flex-wrap items-center gap-3 text-sm">
              {Object.entries(filters)
                .filter(([k, v]) => !["stock", "sale", "rating", "page"].includes(k) && typeof v === "string" && v)
                .map(([k, v]) => <input key={k} type="hidden" name={k} value={String(v)} />)}
              <label className="flex items-center gap-1"><input type="checkbox" name="stock" value="in" defaultChecked={inStock} /> In stock</label>
              <label className="flex items-center gap-1"><input type="checkbox" name="sale" value="1" defaultChecked={onSale} /> On sale</label>
              <select name="rating" defaultValue={minRating || ""} aria-label="Minimum rating" className="rounded-lg border px-2 py-1">
                <option value="">Any rating</option>
                {[4, 3, 2].map((n) => <option key={n} value={n}>{n}★ and up</option>)}
              </select>
              <button className="rounded-lg bg-gray-900 px-4 py-1.5 font-semibold text-white">Apply</button>
            </form>
            {/* Grid */}
            {products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-32 px-4 bg-white rounded-[3rem] border-2 border-dashed border-gray-100 text-center animate-in zoom-in duration-500">
                <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                  <SlidersHorizontal size={40} className="text-gray-300" />
                </div>
                <h3 className="text-2xl font-black text-gray-900 uppercase">
                  Empty inventory
                </h3>
                <p className="text-gray-400 mt-2 max-w-xs font-medium px-4">
                  We couldn&apos;t find any products matching your specific
                  advanced filters.
                </p>
                <Link
                  href="/products"
                  className="mt-8 px-8 py-3 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all shadow-xl shadow-gray-200"
                >
                  Clear all filters
                </Link>
              </div>
            ) : (
              <ProductCatalog products={products} showFilters={showFilters} />
              )}
              {(page > 1 || hasNext) && (
                <nav aria-label="Pagination" className="mt-10 flex items-center justify-center gap-4 text-sm font-semibold">
                  {page > 1 && <Link className="rounded-lg border px-4 py-2" href={pageHref(page - 1)}>Previous</Link>}
                  <span>Page {page}</span>
                  {hasNext && <Link className="rounded-lg border px-4 py-2" href={pageHref(page + 1)}>Next</Link>}
                </nav>
              )}
          </main>
        </div>
      </div>
    </div>
  );
}
