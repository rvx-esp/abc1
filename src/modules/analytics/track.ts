/** Records a funnel step once per browser per day. Never breaks the page. */
export function track(type: "visit" | "product" | "cart" | "checkout") {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    let visitor = localStorage.getItem("gk-visitor");
    if (!visitor) {
      visitor = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem("gk-visitor", visitor);
    }

    // A tagged link replaces the remembered source; it lasts 30 days.
    const saved = document.cookie.match(/(?:^|; )gk_src=([^;]*)/)?.[1];
    let [, source = "direct", campaign = ""] = saved ? decodeURIComponent(saved).split("|") : [];
    if (params.get("utm_source") || params.get("utm_campaign")) {
      source = params.get("utm_source") || "unknown";
      campaign = params.get("utm_campaign") || "";
    }
    document.cookie = `gk_src=${encodeURIComponent(`${visitor}|${source}|${campaign}`)}; path=/; max-age=2592000; samesite=lax`;

    const key = `gk-sent-${type}`;
    const today = new Date().toDateString();
    if (localStorage.getItem(key) === today) return;
    localStorage.setItem(key, today);
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Storage blocked: this visitor is simply not counted
  }
}
