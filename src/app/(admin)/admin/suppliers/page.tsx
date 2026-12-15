import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { assertStaff } from "@/modules/retail/guard";
import { addSupplier } from "@/modules/retail/actions";

export const dynamic = "force-dynamic";
const field = "rounded-lg border bg-transparent p-2";
const button = "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white";

export default async function SuppliersPage() {
  await assertStaff();
  const suppliers = await prisma.supplier.findMany({ include: { purchases: true }, orderBy: { name: "asc" } });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Suppliers</h1>
      <form action={addSupplier} className="flex flex-wrap gap-2 rounded-xl border p-4">
        <input name="name" required placeholder="Name" className={field} />
        <input name="phone" placeholder="Phone" className={field} />
        <input name="address" placeholder="Address" className={`${field} flex-1`} />
        <button className={button}>Save</button>
      </form>
      {suppliers.map((s) => (
        <article key={s.id} className="rounded-xl border p-4 text-sm">
          <p className="font-semibold">{s.name} · {s.phone}</p>
          <p className="opacity-70">{s.address}</p>
          <p>Purchased {formatPrice(s.purchases.reduce((a, p) => a + p.total, 0))} · Due {formatPrice(s.purchases.reduce((a, p) => a + p.total - p.paid, 0))}</p>
        </article>
      ))}
    </div>
  );
}
