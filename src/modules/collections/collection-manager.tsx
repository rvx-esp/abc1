"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, EyeOff, Pin, Plus, RotateCcw, Trash2, X } from "lucide-react";
import {
  createCollection,
  deleteCollection,
  setCollectionProducts,
  updateCollection,
} from "./actions";

export type ManagerProduct = { id: string; name: string; image: string | null };

export type ManagerCollection = {
  id: string;
  name: string;
  subtitle: string;
  mode: "MANUAL" | "TOP_SELLING";
  isActive: boolean;
  position: number;
  limit: number;
  productIds: string[];
  excludedIds: string[];
  /** Top Selling only: products the sales ranking currently adds after the pinned ones. */
  autoIds: string[];
};

const field =
  "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm outline-none focus:border-indigo-500";
const smallBtn =
  "inline-flex items-center gap-1 rounded-lg border border-gray-200 dark:border-gray-700 px-2 py-1 text-xs font-semibold hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40";

export default function CollectionManager({
  collections,
  products,
}: {
  collections: ManagerCollection[];
  products: ManagerProduct[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");

  const handleCreate = () => {
    if (!newName.trim()) return;
    startTransition(async () => {
      const res = await createCollection({ name: newName });
      if (res.success) {
        toast.success("Section created");
        setNewName("");
        router.refresh();
      } else toast.error(res.message);
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Homepage Collections</h1>
        <p className="text-sm text-gray-500">
          Each active collection with at least one product becomes a row on the homepage, in the order below.
          You can also tick collections on a product&apos;s own edit page.
        </p>
      </div>

      <div className="flex gap-2 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New section name, e.g. Eid Sale"
          className={field}
          maxLength={60}
        />
        <button
          onClick={handleCreate}
          disabled={isPending || !newName.trim()}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
        >
          <Plus size={16} /> Add
        </button>
      </div>

      {collections.map((c) => (
        <CollectionCard key={`${c.id}-${c.position}`} collection={c} products={products} />
      ))}
    </div>
  );
}

function CollectionCard({
  collection,
  products,
}: {
  collection: ManagerCollection;
  products: ManagerProduct[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState(collection.name);
  const [subtitle, setSubtitle] = useState(collection.subtitle);
  const [mode, setMode] = useState(collection.mode);
  const [isActive, setIsActive] = useState(collection.isActive);
  const [position, setPosition] = useState(collection.position);
  const [limit, setLimit] = useState(collection.limit);
  const [picked, setPicked] = useState<string[]>(collection.productIds);
  const [hidden, setHidden] = useState<string[]>(collection.excludedIds);
  const [search, setSearch] = useState("");

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const nameOf = (id: string) => byId.get(id)?.name ?? "Deleted product";

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return products
      .filter((p) => !picked.includes(p.id) && p.name.toLowerCase().includes(q))
      .slice(0, 6);
  }, [search, products, picked]);

  const autoVisible = collection.autoIds.filter((id) => !hidden.includes(id) && !picked.includes(id));

  const move = (i: number, dir: -1 | 1) => {
    const next = [...picked];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    setPicked(next);
  };

  const save = () =>
    startTransition(async () => {
      const a = await updateCollection(collection.id, { name, subtitle, mode, isActive, position, limit });
      if (!a.success) {
        toast.error(a.message);
        return;
      }
      const b = await setCollectionProducts(collection.id, picked, mode === "TOP_SELLING" ? hidden : []);
      if (!b.success) {
        toast.error(b.message);
        return;
      }
      toast.success(`"${name}" saved`);
      router.refresh();
    });

  const remove = () => {
    if (!window.confirm(`Delete the section "${collection.name}"? Products are not deleted.`)) return;
    startTransition(async () => {
      const res = await deleteCollection(collection.id);
      if (res.success) {
        toast.success("Section deleted");
        router.refresh();
      } else toast.error(res.message);
    });
  };

  const row = "flex items-center gap-2 rounded-lg border border-gray-100 dark:border-gray-800 px-3 py-2 text-sm";

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 dark:border-gray-800 p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Section name" maxLength={60} />
        <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className={field} placeholder="Short line under the title (optional)" maxLength={160} />
        <select value={mode} onChange={(e) => setMode(e.target.value as ManagerCollection["mode"])} className={field}>
          <option value="MANUAL">I choose the products</option>
          <option value="TOP_SELLING">Automatic: best sellers</option>
        </select>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs text-gray-500">
            Order on homepage
            <input type="number" min={0} max={999} value={position} onChange={(e) => setPosition(Number(e.target.value))} className={field} />
          </label>
          <label className="text-xs text-gray-500">
            Max products
            <input type="number" min={1} max={30} value={limit} onChange={(e) => setLimit(Number(e.target.value))} className={field} />
          </label>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="size-4 accent-indigo-600" />
        Show on homepage
      </label>

      <div className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
          {mode === "TOP_SELLING" ? `Pinned first (${picked.length})` : `Products (${picked.length})`}
        </h3>
        {picked.length === 0 && <p className="text-xs text-gray-500">Nothing here yet. Search below to add products.</p>}
        {picked.map((id, i) => (
          <div key={id} className={row}>
            <span className="flex-1 truncate">{nameOf(id)}</span>
            <button className={smallBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp size={12} /></button>
            <button className={smallBtn} onClick={() => move(i, 1)} disabled={i === picked.length - 1} aria-label="Move down"><ArrowDown size={12} /></button>
            <button className={smallBtn} onClick={() => setPicked(picked.filter((x) => x !== id))} aria-label="Remove"><X size={12} /></button>
          </div>
        ))}

        <div className="relative">
          <input value={search} onChange={(e) => setSearch(e.target.value)} className={field} placeholder={mode === "TOP_SELLING" ? "Search a product to pin first…" : "Search a product to add…"} />
          {matches.length > 0 && (
            <div className="mt-1 space-y-1 rounded-lg border border-gray-200 dark:border-gray-700 p-1">
              {matches.map((p) => (
                <button
                  key={p.id}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-800"
                  onClick={() => {
                    setPicked([...picked, p.id]);
                    setHidden(hidden.filter((x) => x !== p.id));
                    setSearch("");
                  }}
                >
                  {mode === "TOP_SELLING" ? <Pin size={14} /> : <Plus size={14} />}
                  <span className="truncate">{p.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {mode === "TOP_SELLING" && (
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Added automatically from sales ({autoVisible.length})
          </h3>
          {autoVisible.length === 0 && (
            <p className="text-xs text-gray-500">No sales yet, or every best seller is hidden.</p>
          )}
          {autoVisible.map((id) => (
            <div key={id} className={row}>
              <span className="flex-1 truncate">{nameOf(id)}</span>
              <button className={smallBtn} onClick={() => setPicked([...picked, id])}><Pin size={12} /> Pin</button>
              <button className={smallBtn} onClick={() => setHidden([...hidden, id])}><EyeOff size={12} /> Hide</button>
            </div>
          ))}

          {hidden.length > 0 && (
            <>
              <h3 className="pt-2 text-xs font-bold uppercase tracking-wider text-gray-500">Hidden from this section ({hidden.length})</h3>
              {hidden.map((id) => (
                <div key={id} className={row}>
                  <span className="flex-1 truncate">{nameOf(id)}</span>
                  <button className={smallBtn} onClick={() => setHidden(hidden.filter((x) => x !== id))}><RotateCcw size={12} /> Restore</button>
                </div>
              ))}
            </>
          )}
          <p className="text-[11px] text-gray-500">Changes appear after you press Save. Best sellers are counted from all past orders except cancelled, failed or refunded ones.</p>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <button onClick={remove} disabled={isPending} className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 disabled:opacity-50">
          <Trash2 size={14} /> Delete
        </button>
        <button onClick={save} disabled={isPending || !name.trim()} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {isPending ? "Saving…" : "Save"}
        </button>
      </div>
    </div>
  );
}
