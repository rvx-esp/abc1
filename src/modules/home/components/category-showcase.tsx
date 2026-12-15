import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";
import { Product } from "@/types/product";
import ProductCard from "../../products/components/product-card";

interface CategoryShowcaseProps {
  title: string;
  subtitle: string;
  categorySlug: string;
  viewAllHref?: string;
  limit?: number;
  bgVariant?: "white" | "muted";
}

function getCategoryProductsCached(categorySlug: string, limit: number) {
  return unstable_cache(
    async () => {
      return await prisma.product.findMany({
        where: {
          isActive: true,
          category: {
            slug: categorySlug,
            isActive: true,
          },
          OR: [
            { scheduledAt: null },
            { scheduledAt: { lte: new Date() } },
          ],
        },
        take: limit,
        orderBy: {
          createdAt: "desc",
        },
        include: {
          category: true,
        },
      });
    },
    ["home-category-showcase", categorySlug, String(limit)],
    {
      revalidate: 60,
      tags: ["products", `category-${categorySlug}`],
    },
  )();
}

/**
 * Reusable homepage product showcase filtered by category slug.
 */
export default async function CategoryShowcase({
  title,
  subtitle,
  categorySlug,
  viewAllHref,
  limit = 5,
  bgVariant = "white",
}: CategoryShowcaseProps) {
  const products = await getCategoryProductsCached(categorySlug, limit);

  if (products.length === 0) return null;

  return (
    <section
      className={cn(
        "py-8 sm:py-12 lg:py-14 overflow-hidden",
        bgVariant === "muted" ? "bg-gray-50/70 border-y border-gray-100" : "bg-white",
      )}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between mb-6 sm:mb-8 pb-3 border-b border-gray-200/70 gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
              {title}
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 font-normal mt-0.5">
              {subtitle}
            </p>
          </div>

          <Link
            href={viewAllHref ?? `/${categorySlug}`}
            className="group flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors shrink-0"
          >
            <span>View All</span>
            <ArrowRight
              size={14}
              className="group-hover:translate-x-0.5 transition-transform"
            />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-5">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              data={product as unknown as Product}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
