"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

type Item = { slug: string; name: string; image: string | null; price: number };
const KEY = "gamzkit-recently-viewed";

/** Stored only in the visitor's browser. Pass `current` on a product page to record it. */
export function RecentlyViewed({ current }: { current?: Item }) {
  const [items, setItems] = useState<Item[]>([]);
  const json = current ? JSON.stringify(current) : "";

  useEffect(() => {
    // Deferred so server and first client render match.
    const frame = requestAnimationFrame(() => {
      try {
        const viewed: Item | null = json ? JSON.parse(json) : null;
        const stored: Item[] = JSON.parse(localStorage.getItem(KEY) || "[]");
        const others = stored.filter((i) => i.slug !== viewed?.slug);
        setItems(others.slice(0, 6));
        if (viewed) localStorage.setItem(KEY, JSON.stringify([viewed, ...others].slice(0, 12)));
      } catch {
        // Storage blocked or corrupted: show nothing
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [json]);

  if (!items.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8">
      <h2 className="mb-4 text-xl font-bold">Recently viewed</h2>
      <div className="flex gap-4 overflow-x-auto pb-2">
        {items.map((i) => (
          <Link key={i.slug} href={`/products/${i.slug}`} className="w-40 shrink-0 rounded-xl border border-gray-100 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {i.image && <img src={i.image} alt={i.name} className="h-28 w-full object-contain" />}
            <p className="mt-2 line-clamp-2 text-sm font-medium">{i.name}</p>
            <p className="text-sm font-bold">{formatPrice(i.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
