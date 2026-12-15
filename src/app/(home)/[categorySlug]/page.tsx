import ProductView from "@/modules/products/views/product-view";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SELLING_POINTS, breadcrumbSchema, jsonLd } from "@/lib/seo";
import { categoryKeywords } from "@/lib/seo-keywords";

export const revalidate = 60;

export async function generateStaticParams() {
  const categories = await prisma.category.findMany({
    select: { slug: true },
    where: { isActive: true },
  });

  return categories.map((cat) => ({
    categorySlug: cat.slug,
  }));
}

interface CategoryPageProps {
  params: Promise<{
    categorySlug: string;
  }>;
  searchParams: Promise<{
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
    stock?: string;
    sale?: string;
    rating?: string;
  }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { categorySlug } = await params;
  const c = await prisma.category.findFirst({ where: { slug: categorySlug, isActive: true } });
  if (!c) return { title: "Not Found" };
  const title = c.seoTitle || `${c.name} Price in Bangladesh`;
  const description =
    c.seoDescription ||
    c.description?.slice(0, 160) ||
    `Buy ${c.name} online at the best price in Bangladesh. ${SELLING_POINTS}`.slice(0, 160);
  return {
    title,
    description,
    keywords: categoryKeywords({ slug: c.slug, name: c.name, seoKeyword: c.seoKeyword }),
    alternates: { canonical: `/${c.slug}` },
    openGraph: {
      title,
      description,
      url: `/${c.slug}`,
      ...(c.image ? { images: [{ url: c.image, alt: c.name }] } : {}),
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const { categorySlug } = await params;
  const filters = await searchParams;

  // Verify category exists
  const category = await prisma.category.findFirst({
    where: { 
      slug: categorySlug,
      isActive: true,
    },
  });

  if (!category) {
    notFound();
  }

  // Combine category from slug with other filters
  const combinedFilters = {
    ...filters,
    category: category.name,
  };

  const intro =
    category.description ||
    `Shop ${category.name} online in Bangladesh. Compare ${category.name} price in BD and order with cash on delivery to any of the 64 districts.`;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbSchema([
              ["Home", "/"],
              [category.name, `/${category.slug}`],
            ]),
          ),
        }}
      />
      <header className="mx-auto max-w-7xl px-4 pt-6">
        <h1 className="text-2xl font-black text-gray-900">{category.name}</h1>
        <p className="mt-2 text-sm text-gray-600">{intro}</p>
      </header>
      <ProductView filters={combinedFilters} />
    </>
  );
}