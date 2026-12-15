import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import { AuthSync } from "@/components/auth/auth-sync";
import { SITE_KEYWORDS } from "@/lib/seo-keywords";
import { jsonLd as toJsonLd, organizationSchema } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000"
  ),
  title: {
    default: "GamzKit | Esports Accessories & Gadgets",
    template: "%s | GamzKit",
  },
  description:
    "Shop gaming mice, keyboards, headphones and gadgets at the best price in Bangladesh. Cash on delivery and delivery to all 64 districts.",
  keywords: SITE_KEYWORDS,
  creator: "GamzKit",
  publisher: "GamzKit",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "GamzKit",
    title: "GamzKit | Esports Accessories & Gadgets",
    description:
      "Gaming gear and gadgets at the best price in Bangladesh. Cash on delivery available.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "GamzKit Branding",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GamzKit | Esports Accessories & Gadgets",
    description:
      "Gaming gear and gadgets at the best price in Bangladesh. Cash on delivery available.",
    images: ["/og.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "GamzKit",
    url: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:3000"}/products?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html lang="en-BD" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd(organizationSchema()) }}
        />
        <Toaster position="top-center" richColors />
        <AuthSync />
        {children}
      </body>
    </html>
  );
}