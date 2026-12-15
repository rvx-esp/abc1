export const COOKIE = "gk_src";

const clean = (v: unknown) => String(v ?? "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 50);

/** Cookie format: visitorId|source|campaign */
export function parseAttribution(value: string | undefined) {
  if (!value) return null;
  let raw = value;
  try {
    raw = decodeURIComponent(value);
  } catch {
    return null;
  }
  const [visitorId, source, campaign] = raw.split("|").map(clean);
  return visitorId ? { visitorId, source: source || "direct", campaign: campaign || "" } : null;
}

export function roi(f: { revenue: number; cost: number; spend: number }) {
  if (f.spend <= 0) return null;
  return {
    roas: f.revenue / f.spend,
    percent: ((f.revenue - f.cost - f.spend) / f.spend) * 100,
  };
}
