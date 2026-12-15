import type { Metadata } from "next";
import { RecentlyViewed } from "@/modules/products/components/recently-viewed";
import { getStoreAppearance } from "@/modules/admin/actions";
import HeroSection from "@/modules/home/components/hero";
import BrandTicker from "@/modules/home/components/brand-ticker";
import PromoBanner from "@/modules/home/components/promo-banner";
import CategoryTiles from "@/modules/home/components/category-tiles";
import FeaturedProducts from "@/modules/home/components/featured-products";
import CategoryShowcase from "@/modules/home/components/category-showcase";
import StoreHighlights from "@/modules/home/components/store-highlights";

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: "GamzKit | Gaming Gear & Gadgets Price in Bangladesh" },
  description:
    "Buy gaming mouse, keyboard, headphone, monitor and gadget accessories online at the best price in Bangladesh. Cash on delivery, delivery to all 64 districts.",
  alternates: { canonical: "/" },
};

export default async function Home() {
  const { slides } = await getStoreAppearance();
  return (
    <>
      <HeroSection slides={slides} />
      <BrandTicker />
      <PromoBanner />
      <CategoryTiles />
      <FeaturedProducts />
      <CategoryShowcase
        title="Featured Keyboards"
        subtitle="Custom mechanical & rapid-trigger keyboards built for precision"
        categorySlug="keyboards"
        bgVariant="muted"
      />
      <CategoryShowcase
        title="Featured Mice"
        subtitle="Ultralight wireless and esports-grade gaming mice"
        categorySlug="mice"
        bgVariant="white"
      />
      <StoreHighlights />
      <RecentlyViewed />
    </>
  );
}