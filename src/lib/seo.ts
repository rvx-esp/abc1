export const SITE_URL = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "https://gamzkit.com";
export const SITE_NAME = "GamzKit";

/** Shared selling points used in generated descriptions (all true for this store's checkout). */
export const SELLING_POINTS = "Cash on delivery and delivery to all 64 districts of Bangladesh.";

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "OnlineStore",
    name: SITE_NAME,
    url: SITE_URL,
    logo: new URL("/icon.svg", SITE_URL).href,
    areaServed: { "@type": "Country", name: "Bangladesh" },
    currenciesAccepted: "BDT",
    paymentAccepted: "Cash on Delivery",
  };
}

/** items: ordered [name, path] pairs, e.g. [["Home","/"],["Keyboards","/keyboards"]]. */
export function breadcrumbSchema(items: [name: string, path: string][]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: new URL(path, SITE_URL).href,
    })),
  };
}

/** JSON for a <script type="application/ld+json">; "<" is escaped so text cannot close the tag. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");

export function productSchema(p: {
  name: string; slug: string; description: string; images: string[]; sku: string | null;
  brand: string | null; price: number; stock: number; rating: number | null; reviews: number;
}) {
  const url = `${SITE_URL}/products/${p.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    image: p.images.map((i) => new URL(i, SITE_URL).href),
    ...(p.sku ? { sku: p.sku } : {}),
    ...(p.brand ? { brand: { "@type": "Brand", name: p.brand } } : {}),
    // Ratings are included only when real approved reviews exist.
    ...(p.reviews && p.rating
      ? { aggregateRating: { "@type": "AggregateRating", ratingValue: Number(p.rating.toFixed(1)), reviewCount: p.reviews } }
      : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "BDT",
      price: p.price.toFixed(2),
      availability: `https://schema.org/${p.stock > 0 ? "InStock" : "OutOfStock"}`,
    },
  };
}
