import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "https://gamzkit.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/",
          "/account/",
          "/api/",
          // Transactional / private pages: no search value, wastes crawl budget.
          "/cart",
          "/checkout",
          "/order-confirmation",
          "/track-order",
          "/wishlist",
          "/invoice/",
          // Filter & sort combinations duplicate the category page.
          "/*?sort=",
          "/*?minPrice=",
          "/*?maxPrice=",
          "/*?stock=",
          "/*?rating=",
          "/*?sale=",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}