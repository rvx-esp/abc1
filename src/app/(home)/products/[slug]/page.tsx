import { SELLING_POINTS, breadcrumbSchema, jsonLd, productSchema } from "@/lib/seo";
import { fitTitle, productKeywords } from "@/lib/seo-keywords";
import { StockAlertForm } from "@/modules/engagement/product-forms";
import { ProductQA } from "@/modules/engagement/product-qa";
import { BundleOffers } from "@/modules/bundles/bundle-offers";
import { VariantPicker } from "@/modules/products/components/variant-picker";
import { RecentlyViewed } from "@/modules/products/components/recently-viewed";
import { getEffectivePriceCents } from "@/modules/checkout/lib/totals";
import { prisma } from "@/lib/prisma";
import { Product } from "@/modules/products/types";
import ProductDetailsView from "@/modules/products/views/product-details-view";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export const revalidate = 60;

const slugPattern = /^[a-zA-Z0-9_-]+$/;

export async function generateStaticParams() {
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { slug: true },
    take: 100, // Pre-render top 100 products for faster initial loads
  });

  return products.map((product) => ({
    slug: product.slug,
  }));
}

// 1. Next.js 15: params is a Promise
interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const params = await props.params;
  const { slug } = params;

  if (!slug || !slugPattern.test(slug)) {
    return {
      title: "Product Not Found",
    };
  }

  const now = new Date();
  const product = await prisma.product.findFirst({
    where: {
      slug,
      isActive: true,
      OR: [{ scheduledAt: null }, { scheduledAt: { lte: now } }],
    },
    select: {
      name: true,
      description: true,
      image: true,
      brand: true,
      seoTitle: true,
      seoDescription: true,
      seoKeyword: true,
      category: { select: { name: true, slug: true } },
    },
  });

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  // "<name> Price in BD" matches how people in Bangladesh search ("... price in bd").
  const title = product.seoTitle || fitTitle(product.name, "Price in BD");
  const description =
    product.seoDescription ||
    product.description?.substring(0, 160) ||
    `Buy ${product.name} at the best price in Bangladesh. ${SELLING_POINTS}`.slice(0, 160);

  return {
    title,
    description,
    keywords: productKeywords({
      name: product.name,
      brand: product.brand,
      categoryName: product.category?.name,
      categorySlug: product.category?.slug,
      seoKeyword: product.seoKeyword,
    }),
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title,
      description,
      type: "website",
      url: `/products/${slug}`,
      ...(product.image ? { images: [{ url: product.image, alt: product.name }] } : {}),
    },
    twitter: {
      card: product.image ? "summary_large_image" : "summary",
      title,
      description,
      ...(product.image ? { images: [product.image] } : {}),
    },
  };
}

export default async function ProductDetailsPage(props: PageProps) {
  // 2. Must await params
  const params = await props.params;
  const { slug } = params;

  if (!slug || !slugPattern.test(slug)) {
    notFound();
  }

  // 3. Fetch active product from DB
  const now = new Date();
  const productFromDb = await prisma.product.findFirst({
    where: {
      slug,
      isActive: true,
      OR: [{ scheduledAt: null }, { scheduledAt: { lte: now } }],
    },
    include: {
      category: true,
    },
  });

  if (!productFromDb) {
    notFound();
  }

  // Related products fetching based on category
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: productFromDb.categoryId,
      isActive: true,
      OR: [{ scheduledAt: null }, { scheduledAt: { lte: now } }],
      NOT: {
        id: productFromDb.id,
      },
    },
    take: 4,
    include: {
      category: true,
    },
  });

  // 4. Fetch Review Stats
  let averageRating = 0;
  let totalReviews = 0;

  try {
    const reviewStats = await prisma.review.aggregate({
      where: {
        productId: productFromDb.id,
        status: "APPROVED",
      },
      _avg: {
        rating: true,
      },
      _count: {
        rating: true,
      },
    });

    averageRating = reviewStats._avg.rating || 0;
    totalReviews = reviewStats._count.rating || 0;
  } catch (error) {
    console.error("Error fetching review stats:", error);
  }

  // 5. Data Transformation
  const transformedProduct: Product = {
    ...productFromDb,
    description: productFromDb.description || "",
    image: productFromDb.image,
    images: (productFromDb.images && productFromDb.images.length > 0)
      ? productFromDb.images
      : (productFromDb.image ? [productFromDb.image] : ["/placeholder.png"]),
    category: productFromDb.category
      ? {
          ...productFromDb.category,
          products: [],
        }
      : null,
    specs: (productFromDb.specs as Record<string, string | number | boolean | null>) || {},
  };

  const transformedRelatedProducts: Product[] = relatedProducts.map((p) => ({
    ...p,
    description: p.description || "",
    image: p.image,
    images: (p.images && p.images.length > 0)
      ? p.images
      : (p.image ? [p.image] : ["/placeholder.png"]),
    category: p.category ? { ...p.category } : null,
    specs: (p.specs as Record<string, string | number | boolean | null>) || {},
  }));

  const rating = await prisma.review.aggregate({
    where: { productId: productFromDb.id, status: "APPROVED" },
    _avg: { rating: true },
    _count: true,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            productSchema({
              name: productFromDb.name,
              slug: productFromDb.slug,
              description: productFromDb.seoDescription || productFromDb.description || productFromDb.name,
              images: [productFromDb.image, ...(productFromDb.images ?? [])].filter((x): x is string => !!x),
              sku: productFromDb.sku,
              brand: productFromDb.brand,
              price: getEffectivePriceCents(productFromDb, now) / 100,
              stock: productFromDb.stock,
              rating: rating._avg.rating,
              reviews: rating._count,
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(
            breadcrumbSchema([
              ["Home", "/"],
              ...(productFromDb.category
                ? ([[productFromDb.category.name, `/${productFromDb.category.slug}`]] as [string, string][])
                : []),
              [productFromDb.name, `/products/${productFromDb.slug}`],
            ]),
          ),
        }}
      />
    <ProductDetailsView
      product={transformedProduct}
      relatedProducts={transformedRelatedProducts}
      averageRating={averageRating}
      totalReviews={totalReviews}
    />
      <VariantPicker productId={productFromDb.id} group={productFromDb.variantGroup} />
      {productFromDb.stock < 1 && <StockAlertForm productId={productFromDb.id} />}
      <BundleOffers productId={productFromDb.id} />
      <ProductQA productId={productFromDb.id} />
      <RecentlyViewed
        current={{
          slug: productFromDb.slug,
          name: productFromDb.name,
          image: productFromDb.image,
          price: getEffectivePriceCents(productFromDb, now) / 100,
        }}
      />
    </>
  );
}
