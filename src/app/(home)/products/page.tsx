import ProductView from "@/modules/products/views/product-view";
import React from "react";

export const revalidate = 60;

export const metadata = {
  title: "All Products – Gaming Gear & Gadgets Price in BD",
  description:
    "Browse gaming mouse, keyboard, headphone and gadget accessories with prices in BDT. Cash on delivery and delivery all over Bangladesh.",
  alternates: { canonical: "/products" },
};

export default async function page({
  searchParams,
}: {
  searchParams: Promise<{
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
  }>;
}) {
  const params = await searchParams;
  return <ProductView filters={params} />;
}