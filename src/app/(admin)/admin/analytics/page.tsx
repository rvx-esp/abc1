import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { assertStaff } from "@/modules/retail/guard";
import { roi } from "@/modules/analytics/attribution";

export const dynamic = "force-dynamic";

const dhaka = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" });
const field = "rounded-lg border bg-transparent p-2";
const button = "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white";

async function addSpend(formData: FormData) {
  "use server";
  await assertStaff();
  const campaign = String(formData.get("campaign") ?? "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 50);
  const amount = Number(formData.get("amount"));
  const date = new Date(`${formData.get("date")}T12:00:00+06:00`);
  if (!campaign || !(amount > 0) || Number.isNaN(date.getTime())) return;
  await prisma.campaignSpend.create({ data: { campaign, amount, date } });
  revalidatePath("/admin/analytics");
}

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <section className="rounded-xl border p-4 overflow-x-auto">
      <h2 className="mb-2 font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm opacity-60">No data in this period.</p>
      ) : (
        <table className="w-full text-sm">
          <thead><tr>{head.map((h) => <th key={h} className="p-2 text-left">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i} className="border-t">{r.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody>
        </table>
      )}
    </section>
  );
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  await assertStaff();
  const requested = Number((await searchParams).days);
  const days = [7, 30, 90].includes(requested) ? requested : 30;
  const today = dhaka.format(new Date());
  const since = new Date(new Date(`${today}T00:00:00+06:00`).getTime() - (days - 1) * 86_400_000);

  const [orders, events, spend, history] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: since } },
      include: { items: true, cost: true, attribution: true },
    }),
    prisma.visitEvent.findMany({ where: { createdAt: { gte: since } }, select: { visitorId: true, type: true } }),
    prisma.campaignSpend.findMany({ where: { date: { gte: since } } }),
    // All-time, grouped by phone so guests are included.
    prisma.order.groupBy({
      by: ["phone"],
      where: { status: { not: "CANCELLED" } },
      _count: true,
      _sum: { totalAmount: true },
      _min: { createdAt: true, name: true },
    }),
  ]);

  // Sales figures count orders that were not cancelled (including ones still on the way).
  const live = orders.filter((o) => o.status !== "CANCELLED");
  const revenue = live.reduce((a, o) => a + o.totalAmount, 0);

  const group = <T,>(list: T[], key: (x: T) => string, value: (x: T) => number) => {
    const map = new Map<string, number>();
    list.forEach((x) => map.set(key(x), (map.get(key(x)) ?? 0) + value(x)));
    return map;
  };
  const daily = [...group(live, (o) => dhaka.format(o.createdAt), (o) => o.totalAmount)].sort();
  const peak = Math.max(1, ...daily.map(([, v]) => v));
  const items = live.flatMap((o) => o.items);
  const units = group(items, (i) => i.name, (i) => i.quantity);
  const sales = group(items, (i) => i.name, (i) => i.price * i.quantity);
  const methods = group(live, (o) => o.paymentMethod, (o) => o.totalAmount);

  const buyers = new Set(live.map((o) => o.phone));
  const fresh = history.filter((h) => buyers.has(h.phone) && h._min.createdAt! >= since).length;
  const top = [...history].sort((a, b) => (b._sum.totalAmount ?? 0) - (a._sum.totalAmount ?? 0)).slice(0, 10);

  const visitors = (type: string) => new Set(events.filter((e) => e.type === type).map((e) => e.visitorId));
  const visited = visitors("visit");
  const funnel: [string, number][] = [
    ["Visited", visited.size],
    ["Viewed a product", visitors("product").size],
    ["Added to cart", visitors("cart").size],
    ["Reached checkout", visitors("checkout").size],
    ["Ordered", new Set(live.map((o) => o.attribution?.visitorId).filter((v) => v && visited.has(v))).size],
  ];

  const spent = group(spend, (s) => s.campaign, (s) => s.amount);
  const tagged = live.filter((o) => o.attribution?.campaign);
  const campaigns = [...new Set([...spent.keys(), ...tagged.map((o) => o.attribution!.campaign)])].map((name) => {
    const list = tagged.filter((o) => o.attribution!.campaign === name);
    const money = list.reduce((a, o) => a + o.totalAmount, 0);
    const cost = list.reduce((a, o) => a + (o.cost?.amount ?? 0), 0);
    const result = roi({ revenue: money, cost, spend: spent.get(name) ?? 0 });
    return [name, list.length, formatPrice(money), formatPrice(spent.get(name) ?? 0), result ? `${result.roas.toFixed(2)}x` : "-", result ? `${result.percent.toFixed(0)}%` : "-"];
  });
  const sources = [...group(live, (o) => o.attribution?.source ?? "unknown", () => 1)];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Analytics</h1>
      <nav className="flex gap-2 text-sm">
        {[7, 30, 90].map((d) => (
          <a key={d} href={`?days=${d}`} aria-current={d === days ? "page" : undefined} className={`rounded-lg border px-3 py-1.5 ${d === days ? "font-bold border-indigo-600" : ""}`}>{d} days</a>
        ))}
      </nav>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ["Sales", formatPrice(revenue)],
          ["Orders", live.length],
          ["Average order", formatPrice(live.length ? revenue / live.length : 0)],
          ["Cancelled", `${orders.length ? Math.round(((orders.length - live.length) / orders.length) * 100) : 0}%`],
          ["Customers", buyers.size],
          ["New", fresh],
          ["Returning", buyers.size - fresh],
          ["Conversion", funnel[0][1] ? `${((funnel[4][1] / funnel[0][1]) * 100).toFixed(1)}%` : "-"],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border p-4">
            <p className="text-xs opacity-60">{label}</p>
            <p className="text-lg font-bold">{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border p-4 text-sm">
        <h2 className="mb-2 font-bold">Sales by day</h2>
        {daily.map(([day, value]) => (
          <div key={day} className="flex items-center gap-2 py-0.5">
            <span className="w-24 shrink-0">{day}</span>
            <span className="h-3 rounded bg-indigo-500" style={{ width: `${(value / peak) * 50}%` }} />
            <span>{formatPrice(value)}</span>
          </div>
        ))}
      </section>

      <Table title="Top products" head={["Product", "Units", "Sales"]} rows={[...sales].sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n, v]) => [n, units.get(n) ?? 0, formatPrice(v)])} />
      <Table title="Payment methods" head={["Method", "Sales"]} rows={[...methods].map(([m, v]) => [m, formatPrice(v)])} />
      <Table title="Top customers (all time)" head={["Name", "Phone", "Orders", "Spent"]} rows={top.map((c) => [c._min.name ?? "", c.phone, c._count, formatPrice(c._sum.totalAmount ?? 0)])} />
      <Table title="Conversion funnel" head={["Step", "Visitors", "Of all visitors"]} rows={funnel[0][1] ? funnel.map(([s, n]) => [s, n, `${Math.round((n / funnel[0][1]) * 100)}%`]) : []} />
      <Table title="Order sources" head={["Source", "Orders"]} rows={sources} />
      <Table title="Marketing ROI" head={["Campaign", "Orders", "Sales", "Ad spend", "ROAS", "ROI"]} rows={campaigns} />

      <form action={addSpend} className="flex flex-wrap gap-2 rounded-xl border p-4">
        <input name="campaign" required placeholder="Campaign (same as utm_campaign)" className={`${field} flex-1`} />
        <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Ad spend" className={field} />
        <input name="date" type="date" required defaultValue={today} className={field} />
        <button className={button}>Add spend</button>
      </form>
      <p className="text-sm opacity-70 break-all">Tag ad links like this: /products?utm_source=facebook&utm_campaign=winter-sale</p>
    </div>
  );
}
