import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { assertStaff } from "@/modules/retail/guard";
import { profit } from "@/modules/retail/calc";

export const dynamic = "force-dynamic";
const field = "rounded-lg border bg-transparent p-2";
const button = "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export default async function ProfitLossPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string }> }) {
  await assertStaff();
  const params = await searchParams;
  const valid = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : undefined);
  const to = valid(params.to) ?? today();
  const from = valid(params.from) ?? `${to.slice(0, 8)}01`;
  const range = { gte: new Date(`${from}T00:00:00+06:00`), lte: new Date(`${to}T23:59:59.999+06:00`) };

  const [orders, refunds, expenses] = await Promise.all([
    prisma.order.findMany({
      where: { status: "DELIVERED", deliveredAt: range },
      select: { totalAmount: true, taxAmount: true, cost: true },
    }),
    // Refunds on cancelled orders are excluded: those sales were never counted.
    prisma.refund.aggregate({
      where: { status: "COMPLETED", updatedAt: range, order: { status: { not: "CANCELLED" } } },
      _sum: { amount: true },
    }),
    prisma.expense.aggregate({ where: { date: range }, _sum: { amount: true } }),
  ]);

  const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
  const input = {
    sales: sum(orders.map((o) => o.totalAmount)),
    tax: sum(orders.map((o) => o.taxAmount)),
    refunds: refunds._sum.amount ?? 0,
    cost: sum(orders.map((o) => o.cost?.amount ?? 0)),
    expenses: expenses._sum.amount ?? 0,
  };
  const result = profit(input);
  const unknown = orders.filter((o) => !o.cost || o.cost.missing).length;
  const rows: [string, number][] = [
    ["Sales (delivered orders, incl. shipping)", input.sales],
    ["Tax", -input.tax],
    ["Refunds", -input.refunds],
    ["Revenue", result.revenue],
    ["Cost of goods", -input.cost],
    ["Gross profit", result.gross],
    ["Expenses", -input.expenses],
    ["Net profit / loss", result.net],
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Profit &amp; Loss</h1>
      <form className="flex flex-wrap gap-2">
        <input name="from" type="date" defaultValue={from} className={field} />
        <input name="to" type="date" defaultValue={to} className={field} />
        <button className={button}>Show</button>
      </form>
      {unknown > 0 && (
        <p role="alert" className="rounded-lg border border-amber-500 p-3 text-sm">
          {unknown} order(s) have missing cost prices, so profit is overstated. Set costs under Stock Alerts.
        </p>
      )}
      <dl className="rounded-xl border divide-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 p-3">
            <dt>{label}</dt>
            <dd className="font-semibold">{formatPrice(value)}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
