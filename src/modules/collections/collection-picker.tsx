"use client";

import { useEffect, useRef, useState } from "react";
import { LayoutGrid } from "lucide-react";
import { getCollectionOptions, getProductCollectionIds } from "./actions";

type Option = { id: string; name: string; mode: string };

interface CollectionPickerProps {
  /** Selected collection ids. undefined = not loaded or not touched, so nothing will be saved. */
  value: string[] | undefined;
  onChange: (ids: string[]) => void;
  /** Edit form: load the collections this product is already in. */
  productId?: string;
}

/** Checkboxes for the homepage sections (New Arrivals, Trending, ...) a product should appear in. */
export default function CollectionPicker({ value, onChange, productId }: CollectionPickerProps) {
  const [options, setOptions] = useState<Option[] | null>(null);
  const [failed, setFailed] = useState(false);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [opts, current] = await Promise.all([
          getCollectionOptions(),
          productId ? getProductCollectionIds(productId) : Promise.resolve(undefined),
        ]);
        if (cancelled) return;
        setOptions(opts);
        // Only set the selection once the real one is known, so a failed load can never wipe it.
        if (current) onChangeRef.current(current);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId]);

  const selected = value ?? [];
  const toggle = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  };

  return (
    <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-2xs space-y-3">
      <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-800">
        <LayoutGrid size={16} className="text-indigo-600" /> Homepage Sections
      </h2>

      {failed && (
        <p className="text-xs text-red-600">
          Could not load sections. Saving will leave this product&apos;s sections unchanged.
        </p>
      )}
      {!failed && options === null && <p className="text-xs text-gray-500">Loading…</p>}
      {options?.length === 0 && (
        <p className="text-xs text-gray-500">
          No sections yet. Open Admin → Collections to create them.
        </p>
      )}

      <div className="space-y-2">
        {options?.map((o) => (
          <label key={o.id} className="flex items-center gap-2.5 text-sm text-gray-800 dark:text-gray-200 cursor-pointer">
            <input
              type="checkbox"
              checked={selected.includes(o.id)}
              onChange={() => toggle(o.id)}
              className="size-4 rounded border-gray-300 accent-indigo-600"
            />
            <span className="font-medium">{o.name}</span>
            {o.mode === "TOP_SELLING" && (
              <span className="text-[10px] text-gray-500">(automatic by sales · tick to pin first)</span>
            )}
          </label>
        ))}
      </div>
    </div>
  );
}
