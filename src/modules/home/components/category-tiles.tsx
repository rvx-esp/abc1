import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { name: "Gaming Keyboards", slug: "keyboards" },
  { name: "High Precision Mice", slug: "mice" },
  { name: "Pro Audio", slug: "audio" },
  { name: "Monitors", slug: "monitors" },
];

/**
 * "Shop by category" tiles — 2 per row on phones, 4 on desktop.
 */
export default function CategoryTiles() {
  return (
    <section className="bg-white px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="max-w-[1440px] mx-auto">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 tracking-tight mb-5 sm:mb-6">
          Shop by category
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {CATEGORIES.map((cat, i) => (
            <Link
              key={cat.slug}
              href={`/${cat.slug}`}
              className={cn(
                "group rounded-2xl sm:rounded-3xl p-4 sm:p-7 min-h-28 sm:min-h-36 flex flex-col justify-end transition-colors",
                i % 2 === 0
                  ? "bg-indigo-50 hover:bg-indigo-100"
                  : "bg-gray-100 hover:bg-gray-200",
              )}
            >
              <span className="text-base sm:text-xl font-extrabold text-gray-900 leading-tight">
                {cat.name}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs sm:text-sm text-gray-600">
                Browse all
                <ArrowRight
                  size={14}
                  className="group-hover:translate-x-0.5 transition-transform"
                />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
