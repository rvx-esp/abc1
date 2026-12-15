import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { assertStaff } from "@/modules/retail/guard";
import { saveStockSettings } from "@/modules/retail/actions";

export const dynamic = "force-dynamic";
const field = "rounded-lg border bg-transparent p-2";
const button = "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white";

export default async function LowStockPage() {
  await assertStaff();
  const products = await prisma.product.findMany({
    orderBy: { stock: "asc" },
    select: { id: true, name: true, stock: true, lowStockAt: true, cost: true },
  });
  const low = products.filter((p) => p.stock <= p.lowStockAt).length;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Stock alerts</h1>
      <p className="text-sm opacity-70">{low} product(s) at or below their alert level.</p>
      {products.map((p) => (
        <form key={p.id} action={saveStockSettings.bind(null, p.id)} className={`flex flex-wrap items-center gap-2 rounded-xl border p-3 text-sm ${p.stock <= p.lowStockAt ? "border-amber-500" : ""}`}>
          <span className="flex-1 min-w-48 font-semibold">{p.name} <span className={p.stock <= p.lowStockAt ? "text-amber-600" : "opacity-60"}>(stock {p.stock})</span></span>
          <label>Alert at <input name="lowStockAt" type="number" min="0" defaultValue={p.lowStockAt} className={`${field} w-20`} /></label>
          <label>Cost <input name="cost" type="number" min="0" step="0.01" defaultValue={p.cost?.amount ?? ""} className={`${field} w-28`} /></label>
          <button className={button}>Save</button>
        </form>
      ))}
    </div>
  );
}
