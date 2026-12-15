import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Homepage promo banner — links to the /sale page.
 */
export default function PromoBanner() {
  return (
    <section className="bg-white px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
      <div className="max-w-[1440px] mx-auto">
        <div className="bg-indigo-950 text-white rounded-3xl px-6 py-8 sm:px-12 sm:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-10">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-[0.15em] uppercase text-indigo-200">
              Winter sale
            </p>
            <h2 className="mt-3 text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              Save big on pro gaming gear
            </h2>
            <p className="mt-3 text-sm sm:text-base text-indigo-200 leading-relaxed">
              Keyboards, mice, headsets and monitors at limited-time prices.
            </p>
            <Link
              href="/sale"
              className="mt-6 inline-flex items-center gap-2 min-h-11 bg-white text-indigo-950 font-bold text-sm px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
            >
              Shop the sale
              <ArrowRight size={16} />
            </Link>
          </div>

          <Image
            src="/logo-mark.svg"
            alt="GamzKit logo"
            width={1233}
            height={575}
            unoptimized
            className="hidden md:block shrink-0 w-48 h-auto invert"
          />
        </div>
      </div>
    </section>
  );
}
