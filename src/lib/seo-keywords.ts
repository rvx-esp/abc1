// SEO keyword data for GamzKit.
//
// Source: Google Trends keyword research for Bangladesh (keywords_by_category.zip),
// filtered to terms a gadget/gaming-gear store can honestly target: shop-intent
// phrases ("... price in bd"), generic product terms and top brands. Tutorial /
// download / model-number / competitor-shop queries were left out on purpose.
//
// How it is used (see seo.ts callers):
//  - <title> / meta description defaults for categories and products
//  - meta keywords (ignored by Google, still read by some engines)
//  - JSON-LD, breadcrumbs and the short intro text on category pages
// Admin-entered SEO fields (seoTitle, seoDescription, seoKeyword) always win.

export const KEYWORD_GROUPS = {
  keyboard: [
    "gaming keyboard",
    "gaming keyboard and mouse",
    "bluetooth keyboard",
    "gaming keyboard price in bd",
    "keyboard price in bd",
    "bluetooth keyboard and mouse",
    "gaming keyboard price in bangladesh",
    "mechanical keyboard price in bangladesh",
  ],
  mouse: [
    "wireless gaming mouse",
    "wireless mouse",
    "gaming mouse price",
    "gaming mouse price in bd",
    "mouse price in bd",
    "best gaming mouse",
    "gaming mouse pad",
    "mouse pad",
    "logitech gaming mouse",
    "logitech mouse",
    "fantech mouse",
    "havit gaming mouse",
  ],
  headphone: [
    "headphone price",
    "bluetooth headphones",
    "headphone price in bd",
    "best headphone",
    "headphone bluetooth",
    "bluetooth headphone",
    "gaming headphone",
    "wireless headphone",
    "headphone price in bangladesh",
    "headphones",
    "wired headphone",
  ],
  tws: [
    "best wireless earbuds",
    "tws earbuds",
    "tws price in bangladesh",
    "best wireless earbuds for calls",
    "anc tws",
    "earbuds price",
    "best tws",
    "soundcore earbuds",
    "qcy tws",
    "soundcore tws",
    "anker tws",
  ],
  iem: [
    "iem price in bd",
    "bluetooth earphone price in bd",
    "kz iem",
    "best iem",
    "iem earphones",
    "kz iem earphones",
    "type c iem",
    "iem earphone",
    "gaming iem",
    "iem earphone price in bangladesh",
  ],
  neckband: [
    "oraimo neckband",
    "oraimo neckband price in bangladesh",
    "neckband price in bd",
    "oneplus neckband",
    "realme neckband",
    "best neckband",
    "neckband headphones price in bangladesh",
    "neckband",
    "soundcore neckband",
    "neckband price in bangladesh",
  ],
  speaker: [
    "bluetooth speaker",
    "bluetooth speaker price",
    "bluetooth speaker price in bangladesh",
    "speaker price in bangladesh",
    "portable bluetooth speaker",
    "speaker bluetooth portable",
    "wireless bluetooth speaker",
    "jbl bluetooth speaker",
    "jbl speaker",
    "jbl speaker bluetooth",
    "bluetooth mini speaker",
  ],
  dac: [
    "dac",
    "usb dac price in bangladesh",
    "portable dac amp price in bangladesh",
  ],
  powerbank: [
    "power bank 20000mah",
    "power bank 20000mah price in bangladesh",
    "power bank price",
    "power bank 10000mah price in bangladesh",
    "power bank price in bd",
    "baseus power bank",
    "20000mah power bank",
    "power bank price in bangladesh",
    "anker power bank",
    "oraimo power bank",
    "wireless power bank",
  ],
  charger: [
    "anker charger",
    "type c to type c cable",
    "usb hub price in bd",
    "type c cable price in bd",
    "anker cable",
    "anker adapter",
    "anker 45w charger",
    "anker charger price in bd",
  ],
  cooler: [
    "phone cooler",
    "gaming cooling fan price in bangladesh",
    "mobile cooler price in bangladesh",
    "mobile gaming cooler price in bangladesh",
    "phone cooler for gaming price in bangladesh",
  ],
  gamingAcc: [
    "gaming controller price in bangladesh",
    "gaming desk accessories price in bangladesh",
    "gaming finger sleeves price in bangladesh",
    "gaming microphone price in bangladesh",
    "gaming setup accessories price in bangladesh",
    "gaming triggers for mobile price in bangladesh",
    "mobile gaming controller price in bangladesh",
    "mobile gaming fan price in bangladesh",
    "mobile gaming trigger price in bangladesh",
    "rgb gaming accessories price in bangladesh",
  ],
  mobileAcc: [
    "mobile phone accessories",
    "mobile accessories shop",
    "mobile accessories bd",
    "mobile stand price in bangladesh",
    "phone holder price in bangladesh",
  ],
  smart: [
    "smart watch",
    "bluetooth tracker price in bangladesh",
    "led desk lamp price in bangladesh",
    "mini projector price in bangladesh",
    "mini vacuum cleaner price in bangladesh",
    "portable fan price in bangladesh",
    "smart watch price in bangladesh",
  ],
} as const;

export type KeywordGroup = keyof typeof KEYWORD_GROUPS;

/** Which keyword groups a category uses, matched on its slug + name. */
const CATEGORY_RULES: { match: RegExp; groups: KeywordGroup[] }[] = [
  { match: /keyboard|keypad/, groups: ["keyboard"] },
  { match: /mouse|mice|mousepad|mouse-pad/, groups: ["mouse"] },
  { match: /tws|earbud/, groups: ["tws"] },
  { match: /iem|earphone|in-ear/, groups: ["iem"] },
  { match: /neckband/, groups: ["neckband"] },
  { match: /speaker/, groups: ["speaker"] },
  { match: /headphone|headset/, groups: ["headphone"] },
  { match: /\bdac\b|audio-player/, groups: ["dac"] },
  { match: /power-?\s?bank/, groups: ["powerbank"] },
  { match: /charger|cable|adapter|\bhub\b/, groups: ["charger"] },
  { match: /cooler|cooling/, groups: ["cooler"] },
  { match: /smart|watch|tracker/, groups: ["smart"] },
  { match: /^audio$|audio/, groups: ["headphone", "tws", "iem", "speaker", "neckband"] },
  {
    match: /accessor/,
    groups: ["gamingAcc", "mobileAcc", "charger", "powerbank", "cooler"],
  },
  { match: /monitor/, groups: ["gamingAcc"] },
];

/** Store-wide keywords (home page + default layout). */
export const SITE_KEYWORDS: string[] = [
  "gaming gear Bangladesh",
  "gaming accessories price in Bangladesh",
  "gadgets bd",
  "mobile accessories bd",
  "gaming mouse price in bd",
  "gaming keyboard price in bd",
  "headphone price in bd",
  "wireless earbuds price in Bangladesh",
  "bluetooth speaker price in Bangladesh",
  "power bank price in Bangladesh",
  "esports accessories",
  "GamzKit",
];

function dedupe(list: (string | null | undefined)[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of list) {
    const k = raw?.trim();
    if (!k) continue;
    const key = k.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(k);
    if (out.length >= max) break;
  }
  return out;
}

function groupsFor(slug: string, name: string): KeywordGroup[] {
  const text = `${slug} ${name}`.toLowerCase();
  const found = new Set<KeywordGroup>();
  for (const rule of CATEGORY_RULES) {
    if (rule.match.test(text)) rule.groups.forEach((g) => found.add(g));
  }
  return [...found];
}

/** Keyword list for a category page. */
export function categoryKeywords(input: {
  slug: string;
  name: string;
  seoKeyword?: string | null;
}): string[] {
  const { slug, name, seoKeyword } = input;
  const groups = groupsFor(slug, name);
  // Round-robin so every group gets its best terms in before the cap.
  const mixed: string[] = [];
  for (let i = 0; i < 6; i++) {
    for (const g of groups) {
      const term = KEYWORD_GROUPS[g][i];
      if (term) mixed.push(term);
    }
  }
  return dedupe(
    [
      seoKeyword,
      `${name} price in Bangladesh`,
      `${name} price in BD`,
      `buy ${name} online Bangladesh`,
      ...mixed,
    ],
    15,
  );
}

/** Keyword list for a product page. */
export function productKeywords(input: {
  name: string;
  brand?: string | null;
  categorySlug?: string | null;
  categoryName?: string | null;
  seoKeyword?: string | null;
}): string[] {
  const { name, brand, categorySlug, categoryName, seoKeyword } = input;
  const groups = groupsFor(categorySlug ?? "", categoryName ?? "");
  const mixed: string[] = [];
  for (let i = 0; i < 3; i++) {
    for (const g of groups) {
      const term = KEYWORD_GROUPS[g][i];
      if (term) mixed.push(term);
    }
  }
  return dedupe(
    [
      seoKeyword,
      name,
      `${name} price in Bangladesh`,
      `${name} price in BD`,
      brand ? `${brand} ${categoryName ?? ""} Bangladesh`.replace(/\s+/g, " ") : null,
      brand ? `${brand} Bangladesh` : null,
      categoryName ? `${categoryName} price in Bangladesh` : null,
      ...mixed,
    ],
    15,
  );
}

/** "Name | extras" that stays under ~50 chars so the " | GamzKit" suffix still fits in 60. */
export function fitTitle(base: string, suffix: string, max = 50): string {
  const full = `${base} ${suffix}`;
  if (full.length <= max) return full;
  if (base.length <= max) return base;
  return `${base.slice(0, max - 1).trimEnd()}…`;
}
