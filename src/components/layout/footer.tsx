import Link from "next/link";
import Image from "next/image";
import { Facebook, MessageCircle } from "lucide-react";
import { NewsletterForm } from "@/modules/newsletter/newsletter-form";

// --- Type Definitions (Strict Type Safety) ---

interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  title: string;
  links: FooterLink[];
}

interface SocialLink {
  platform: string;
  icon: React.ElementType;
  href: string;
}

// --- Data Configuration ---

const FOOTER_LINKS: FooterColumn[] = [
  {
    title: "Shop & Account",
    links: [
      { label: "All Products", href: "/products" },
      { label: "Sale Deals", href: "/sale" },
      { label: "Compare Gears", href: "/compare" },
      { label: "Track Order", href: "/track-order" },
      { label: "Order History", href: "/account/orders" },
    ],
  },
  {
    title: "Customer Service",
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "My Addresses", href: "/account/addresses" },
      { label: "Return Policy", href: "/returns" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "My Account", href: "/account" },
    ],
  },
  {
    title: "GamzKit",
    links: [
      { label: "Gaming Keyboards", href: "/products?category=keyboards" },
      { label: "High Precision Mice", href: "/products?category=mice" },
      { label: "Pro Audio", href: "/products?category=audio" },
      { label: "Monitors", href: "/products?category=monitors" },
    ],
  },
];

const SOCIAL_LINKS: SocialLink[] = [
  { platform: "Facebook", icon: Facebook, href: "https://www.facebook.com/gamzkit" },
  { platform: "WhatsApp", icon: MessageCircle, href: "https://wa.me/8801581909709" },
];

// --- Components ---

export function Footer() {
  const currentYear: number = new Date().getFullYear();

  return (
    <footer className="w-full bg-zinc-950 border-t border-zinc-800 text-zinc-400 font-sans">
      <div className="max-w-[1440px] mx-auto px-6 pt-16 pb-8">
        <NewsletterForm />

        {/* Top Section: Brand & Links */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 mb-16">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link
              href="/"
              className="flex items-center gap-2 text-white group w-fit"
            >
              <Image src="/logo-full-white.png" alt="GamzKit logo" width={1656} height={215} className="h-6 w-auto" />
            </Link>
            <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
              Building the next generation of mechanical intelligence tools.
              Optimized for performance, designed for scale.
            </p>
          </div>

          {/* Links Grid */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {FOOTER_LINKS.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-semibold text-white tracking-wide mb-4">
                  {column.title}
                </h3>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm hover:text-indigo-400 transition-colors duration-200 block w-fit"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px w-full bg-linear-to-r from-transparent via-zinc-800 to-transparent mb-8" />

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-sm text-zinc-500 order-2 md:order-1">
            &copy; {currentYear} GamzKit Inc. All rights reserved.
          </div>

          {/* Social Icons */}
          {SOCIAL_LINKS.length > 0 && (
          <div className="flex items-center gap-3 order-1 md:order-2">
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.platform}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-full transition-all duration-300 border border-transparent hover:border-zinc-700"
                aria-label={item.platform}
              >
                <item.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
          )}
        </div>
      </div>
    </footer>
  );
}
