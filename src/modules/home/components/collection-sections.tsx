import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getHomeCollections } from "@/modules/collections/data";
import ProductCard from "../../products/components/product-card";

/** One homepage row per active collection (New Arrivals, Top Selling, Trending, ...). Empty ones are skipped. */
export default async function CollectionSections() {
  const collections = await getHomeCollections();

  return (
    <>
      {collections.map((collection, i) => (
        <section
          key={collection.id}
          className={cn(
            "py-8 sm:py-12 lg:py-14 overflow-hidden",
            i % 2 === 1 ? "bg-gray-50/70 border-y border-gray-100" : "bg-white",
          )}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between mb-6 sm:mb-8 pb-3 border-b border-gray-200/70 gap-4">
              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight">
                  {collection.name}
                </h2>
                {collection.subtitle && (
                  <p className="text-xs sm:text-sm text-gray-500 font-normal mt-0.5">
                    {collection.subtitle}
                  </p>
                )}
              </div>

              <Link
                href="/products"
                className="group flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 transition-colors shrink-0"
              >
                <span>View All</span>
                <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-5">
              {collection.products.map((product) => (
                <ProductCard key={product.id} data={product} />
              ))}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
