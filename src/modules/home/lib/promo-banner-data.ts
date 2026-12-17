import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

export interface PromoBannerData {
  isActive: boolean;
  label: string;
  title: string;
  text: string;
  buttonText: string;
  link: string;
  image: string;
}

/** Shown until an admin saves the banner for the first time. */
export const DEFAULT_PROMO: PromoBannerData = {
  isActive: true,
  label: "Winter sale",
  title: "Save big on pro gaming gear",
  text: "Keyboards, mice, headsets and monitors at limited-time prices.",
  buttonText: "Shop the sale",
  link: "/sale",
  image: "",
};

export const getPromoBanner = unstable_cache(
  async (): Promise<PromoBannerData> => {
    try {
      const row = await prisma.promoBanner.findUnique({ where: { id: "main" } });
      if (!row) return DEFAULT_PROMO;
      return {
        isActive: row.isActive,
        label: row.label ?? "",
        title: row.title,
        text: row.text ?? "",
        buttonText: row.buttonText ?? "",
        link: row.link ?? "",
        image: row.image ?? "",
      };
    } catch {
      // Table not created yet (before the first `prisma db push`) or DB hiccup.
      return DEFAULT_PROMO;
    }
  },
  ["promo-banner"],
  { revalidate: 300, tags: ["promo-banner"] },
);
