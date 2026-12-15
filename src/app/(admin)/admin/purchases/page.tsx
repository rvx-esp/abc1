import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { assertStaff } from "@/modules/retail/guard";
import { addPurchase, payPurchase } from "@/modules/retail/actions";

export const dynamic = "force-dynamic";
const field = "rounded-lg border bg-transparent p-2";
const button = "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export default async function PurchasesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await assertStaff();
  const { error } = await searchParams;
  const [suppliers, products, purchases] = await Promise.all([
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.purchase.findMany({
      include: { supplier: true, items: { include: { product: { select: { name: true } } } } },
      orderBy: { date: "desc" },
      take: 50,
    }),
  ]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Purchases</h1>
      <p className="text-sm opacity-70">Saving adds the quantities to stock. Add a supplier first.</p>
      {error && <p role="alert" className="text-sm text-red-600">Choose at least one product.</p>}
      <form action={addPurchase} className="space-y-2 rounded-xl border p-4">
        <div className="flex flex-wrap gap-2">
          <select name="supplierId" required className={field}>
            <option value="">Supplier</option>
            {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <input name="invoiceNo" placeholder="Supplier invoice no." className={field} />
          <input name="date" type="date" required defaultValue={today()} className={field} />
          <input name="paid" type="number" min="0" step="0.01" defaultValue="0" aria-label="Amount paid" className={field} />
        </div>
        {[0, 1, 2, 3, 4].map((row) => (
          <div key={row} className="flex flex-wrap gap-2">
            <select name="productId" aria-label="Product" className={`${field} flex-1 min-w-48`}>
              <option value="">Product</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <input name="quantity" type="number" min="1" placeholder="Qty" className={`${field} w-24`} />
            <input name="unitCost" type="number" min="0" step="0.01" placeholder="Unit cost" className={`${field} w-32`} />
          </div>
        ))}
        <button className={button}>Receive goods</button>
      </form>
      {purchases.map((p) => (
        <article key={p.id} className="rounded-xl border p-4 text-sm space-y-1">
          <p className="font-semibold">{p.supplier.name} · {p.date.toLocaleDateString("en-GB")} {p.invoiceNo && `· ${p.invoiceNo}`}</p>
          {p.items.map((i) => <p key={i.id}>{i.product.name}: {i.quantity} × {formatPrice(i.unitCost)}</p>)}
          <p>Total {formatPrice(p.total)} · Paid {formatPrice(p.paid)} · Due {formatPrice(p.total - p.paid)}</p>
          {p.total - p.paid > 0.001 && (
            <form action={payPurchase.bind(null, p.id)} className="flex gap-2">
              <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Pay" className={field} />
              <button className={button}>Add payment</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
