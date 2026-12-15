import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertStaff } from "@/modules/retail/guard";

export const dynamic = "force-dynamic";

async function save(kind: "product" | "category", id: string, formData: FormData) {
  "use server";
  await assertStaff();
  const value = (key: string, max: number) => String(formData.get(key) ?? "").trim().slice(0, max) || null;
  const data = { seoKeyword: value("keyword", 80), seoTitle: value("title", 70), seoDescription: value("description", 170) };
  if (kind === "product") {
    const p = await prisma.product.update({ where: { id }, data });
    revalidatePath(`/products/${p.slug}`);
  } else {
    const c = await prisma.category.update({ where: { id }, data });
    revalidatePath(`/${c.slug}`);
  }
  revalidatePath("/admin/seo");
}

interface Row { id: string; name: string; seoKeyword: string | null; seoTitle: string | null; seoDescription: string | null }

function SeoForm({ kind, row }: { kind: "product" | "category"; row: Row }) {
  const keyword = row.seoKeyword?.toLowerCase();
  const missing = keyword
    ? [["title", row.seoTitle], ["description", row.seoDescription]].filter(([, v]) => !v?.toLowerCase().includes(keyword)).map(([k]) => k)
    : [];
  const field = "w-full rounded-lg border bg-transparent p-2";
  return (
    <details className="rounded-xl border p-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        {row.name} <span className="font-normal opacity-60">{!row.seoTitle || !row.seoDescription ? "· incomplete" : missing.length ? `· keyword missing in ${missing.join(", ")}` : "· ok"}</span>
      </summary>
      <form action={save.bind(null, kind, row.id)} className="mt-3 space-y-2">
        <input name="keyword" defaultValue={row.seoKeyword ?? ""} maxLength={80} placeholder="Main keyword" aria-label="Main keyword" className={field} />
        <input name="title" defaultValue={row.seoTitle ?? ""} maxLength={70} placeholder="SEO title (up to about 60 characters)" aria-label="SEO title" className={field} />
        <textarea name="description" defaultValue={row.seoDescription ?? ""} maxLength={170} rows={3} placeholder="Meta description (about 150 characters)" aria-label="Meta description" className={field} />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Save</button>
      </form>
    </details>
  );
}

export default async function SeoPage() {
  await assertStaff();
  const select = { id: true, name: true, seoKeyword: true, seoTitle: true, seoDescription: true };
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ select, orderBy: { name: "asc" } }),
    prisma.product.findMany({ select, orderBy: { name: "asc" } }),
  ]);
  return (
    <div className="space-y-3">
      <h1 className="text-2xl font-bold">SEO</h1>
      <h2 className="font-bold">Categories</h2>
      {categories.map((c) => <SeoForm key={c.id} kind="category" row={c} />)}
      <h2 className="pt-4 font-bold">Products</h2>
      {products.map((p) => <SeoForm key={p.id} kind="product" row={p} />)}
    </div>
  );
}
