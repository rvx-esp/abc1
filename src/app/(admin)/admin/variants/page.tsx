import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function assertStaff() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role ?? "";
  if (!["SUPER_ADMIN", "MANAGER"].includes(role)) redirect("/admin");
}

async function save(id: string, formData: FormData) {
  "use server";
  await assertStaff();
  const text = (key: string) => String(formData.get(key) ?? "").trim().slice(0, 60) || null;
  const product = await prisma.product.update({
    where: { id },
    data: { variantGroup: text("group")?.toLowerCase() ?? null, variantLabel: text("label") },
  });
  revalidatePath(`/products/${product.slug}`);
  revalidatePath("/admin/variants");
}

export default async function VariantsPage() {
  await assertStaff();
  const products = await prisma.product.findMany({
    orderBy: [{ variantGroup: "asc" }, { name: "asc" }],
    select: { id: true, name: true, variantGroup: true, variantLabel: true, stock: true },
  });
  const field = "rounded-lg border bg-transparent p-2";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Product variants</h1>
      <p className="text-sm opacity-70">
        Add each colour or size as its own product (own price, stock and photos). Give them the same group name here and a short label such as Black or XL.
      </p>
      {products.map((p) => (
        <form key={p.id} action={save.bind(null, p.id)} className="flex flex-wrap items-center gap-2 rounded-xl border p-3 text-sm">
          <span className="flex-1 min-w-48 font-semibold">{p.name} <span className="opacity-60">(stock {p.stock})</span></span>
          <input name="group" defaultValue={p.variantGroup ?? ""} placeholder="Group" aria-label="Variant group" className={field} />
          <input name="label" defaultValue={p.variantLabel ?? ""} placeholder="Label" aria-label="Variant label" className={field} />
          <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Save</button>
        </form>
      ))}
    </div>
  );
}
