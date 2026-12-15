import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { assertStaff } from "@/modules/retail/guard";

export const dynamic = "force-dynamic";

async function create(formData: FormData) {
  "use server";
  await assertStaff();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const percent = Number(formData.get("percent"));
  const productIds = [...new Set(formData.getAll("productId").map(String).filter(Boolean))];
  if (!name || !(percent > 0 && percent <= 90) || productIds.length < 2) redirect("/admin/bundles?error=1");
  await prisma.bundle.create({ data: { name, percent, productIds } });
  revalidatePath("/admin/bundles");
  redirect("/admin/bundles");
}

async function toggle(id: string, isActive: boolean) {
  "use server";
  await assertStaff();
  await prisma.bundle.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/bundles");
}

export default async function BundlesPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await assertStaff();
  const { error } = await searchParams;
  const [products, bundles] = await Promise.all([
    prisma.product.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } }),
    prisma.bundle.findMany({ orderBy: { createdAt: "desc" } }),
  ]);
  const names = new Map(products.map((p) => [p.id, p.name]));
  const field = "rounded-lg border bg-transparent p-2";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Bundle offers</h1>
      {error && <p role="alert" className="text-sm text-red-600">Enter a name, 1–90%, and at least two different products.</p>}
      <form action={create} className="space-y-2 rounded-xl border p-4">
        <input name="name" required placeholder="Offer name" className={field} />
        <input name="percent" type="number" min="1" max="90" required placeholder="Discount %" className={`${field} ml-2 w-32`} />
        {[0, 1, 2, 3].map((i) => (
          <select key={i} name="productId" aria-label={`Product ${i + 1}`} className={`${field} block w-full`}>
            <option value="">Product {i + 1}</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
        ))}
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Create bundle</button>
      </form>
      {bundles.map((b) => (
        <form key={b.id} action={toggle.bind(null, b.id, !b.isActive)} className="flex flex-wrap items-center gap-3 rounded-xl border p-4 text-sm">
          <span className="flex-1">
            <strong>{b.name}</strong> · {b.percent}% · {b.productIds.map((id) => names.get(id) ?? "deleted product").join(" + ")}
          </span>
          <button className="font-semibold text-indigo-600">{b.isActive ? "Turn off" : "Turn on"}</button>
        </form>
      ))}
    </div>
  );
}
