import { z } from "zod";

export const TOP_BAR_MODES = ["utility", "marquee", "announcement"] as const;
export type TopBarMode = (typeof TOP_BAR_MODES)[number];

export interface TopBarNavLink {
  label: string;
  href: string;
}

export interface TopBarSocialLinks {
  facebook?: string;
  instagram?: string;
  youtube?: string;
  github?: string;
}

export interface TopBarConfig {
  mode: TopBarMode;
  phone: string;
  email: string;
  centerText: string;
  centerLink: string;
  centerLinkLabel: string;
  social: TopBarSocialLinks;
  navLinks: TopBarNavLink[];
  showOnMobile: boolean;
  bgColor: string;
}

export const TOP_BAR_BG_PRESETS = [
  { label: "TechDiversity Dark", value: "#1C1F29" },
  { label: "Zinc Black", value: "#09090B" },
  { label: "Deep Indigo", value: "#312E81" },
  { label: "Slate Navy", value: "#0F172A" },
] as const;

export const DEFAULT_TOP_BAR_CONFIG: TopBarConfig = {
  mode: "utility",
  phone: "+8801581909709",
  email: "support@gamzkit.com",
  centerText: "",
  centerLink: "",
  centerLinkLabel: "Shop Now",
  social: {
    facebook: "",
    instagram: "",
    youtube: "",
    github: "",
  },
  navLinks: [
    { label: "Track Order", href: "/track-order" },
    { label: "Contact Us", href: "/contact" },
    { label: "Privacy Policy", href: "/privacy" },
  ],
  showOnMobile: false,
  bgColor: "#1C1F29",
};

const safeHrefSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === "" || val.startsWith("/") || /^https?:\/\//i.test(val),
    "Link must be a relative path (/) or http(s) URL",
  );

export const topBarConfigSchema = z.object({
  mode: z.enum(TOP_BAR_MODES).default("utility"),
  phone: z.string().trim().max(40).default(""),
  email: z
    .string()
    .trim()
    .max(120)
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Invalid email address",
    )
    .default(""),
  centerText: z.string().trim().max(250).default(""),
  centerLink: safeHrefSchema.default(""),
  centerLinkLabel: z.string().trim().max(40).default("Shop Now"),
  social: z
    .object({
      facebook: safeHrefSchema.optional().default(""),
      instagram: safeHrefSchema.optional().default(""),
      youtube: safeHrefSchema.optional().default(""),
      github: safeHrefSchema.optional().default(""),
    })
    .default({ facebook: "", instagram: "", youtube: "", github: "" }),
  navLinks: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Label is required").max(40),
        href: safeHrefSchema.refine((v) => v.length > 0, "URL is required"),
      }),
    )
    .max(6)
    .default([]),
  showOnMobile: z.boolean().default(false),
  bgColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a 6-digit hex color")
    .default("#1C1F29"),
});

interface SerializedTopBarPayload extends TopBarConfig {
  __v: 2;
}

/**
 * Serializes structured top-bar settings into `SiteSettings.topBarText` so the
 * full utility/marquee config persists without altering the Prisma schema.
 */
export function serializeTopBarConfig(config: TopBarConfig): string {
  const validated = topBarConfigSchema.parse(config);
  const payload: SerializedTopBarPayload = {
    __v: 2,
    ...validated,
  };
  return JSON.stringify(payload);
}

/**
 * Parses either a v2 JSON top-bar payload or a legacy plain-text announcement
 * stored in `SiteSettings.topBarText`.
 */
export function parseTopBarConfig(
  rawText?: string | null,
  rawLink?: string | null,
): TopBarConfig {
  if (!rawText || !rawText.trim()) {
    return {
      ...DEFAULT_TOP_BAR_CONFIG,
      centerLink: rawLink?.trim() || "",
    };
  }

  const trimmed = rawText.trim();
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as Partial<SerializedTopBarPayload>;
      if (parsed && parsed.__v === 2) {
        const validated = topBarConfigSchema.safeParse(parsed);
        if (validated.success) {
          return validated.data;
        }
      }
    } catch {
      // Fall through to legacy plain-text handling
    }
  }

  return {
    ...DEFAULT_TOP_BAR_CONFIG,
    mode: "announcement",
    centerText: trimmed,
    centerLink: rawLink?.trim() || "",
  };
}
