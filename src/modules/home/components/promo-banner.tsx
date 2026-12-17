import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPromoBanner } from "../lib/promo-banner-data";

/**
 * Homepage promo banner. Text, button link and image are edited in
 * Admin → Appearance → Homepage Promo Banner.
 */
export default async function PromoBanner() {
  const promo = await getPromoBanner();
  if (!promo.isActive) return null;

  const link = promo.link || "/sale";

  return (
    <section className="bg-white px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
      <div className="max-w-[1440px] mx-auto">
        <div className="bg-indigo-950 text-white rounded-3xl px-6 py-8 sm:px-12 sm:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6 md:gap-10 overflow-hidden">
          <div className="max-w-xl">
            {promo.label && (
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-indigo-200">
                {promo.label}
              </p>
            )}
            <h2 className="mt-3 text-2xl sm:text-4xl lg:text-5xl font-black leading-tight tracking-tight">
              {promo.title}
            </h2>
            {promo.text && (
              <p className="mt-3 text-sm sm:text-base text-indigo-200 leading-relaxed">
                {promo.text}
              </p>
            )}
            {promo.buttonText && (
              <Link
                href={link}
                className="mt-6 inline-flex items-center gap-2 min-h-11 bg-white text-indigo-950 font-bold text-sm px-6 py-3 rounded-xl hover:bg-indigo-50 transition-colors"
              >
                {promo.buttonText}
                <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {promo.image ? (
            <Link href={link} className="block shrink-0 w-full max-w-sm mx-auto md:mx-0 md:max-w-none md:w-[360px] lg:w-[460px]">
              <Image
                src={promo.image}
                alt={promo.title}
                width={1200}
                height={900}
                unoptimized
                sizes="(max-width: 768px) 100vw, 460px"
                className="w-full h-auto object-contain"
              />
            </Link>
          ) : (
            <Image
              src="/logo-mark.svg"
              alt="GamzKit logo"
              width={1233}
              height={575}
              unoptimized
              className="hidden md:block shrink-0 w-48 h-auto invert"
            />
          )}
        </div>
      </div>
    </section>
  );
}
