"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, Save, Tag } from "lucide-react";
import CloudinaryUpload from "@/components/ui/cloudinary-upload";
import { updatePromoBanner } from "../promo-banner-actions";
import type { PromoBannerData } from "@/modules/home/lib/promo-banner-data";

const inputClass =
  "w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm text-gray-900 dark:text-white focus:border-indigo-500 outline-none";
const labelClass = "block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5";

export default function PromoBannerForm({ initial }: { initial: PromoBannerData }) {
  const [form, setForm] = useState<PromoBannerData>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof PromoBannerData>(key: K, value: PromoBannerData[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  async function onSave() {
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      await updatePromoBanner(form);
      toast.success("Promo banner updated!");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save promo banner");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="w-full bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-950 rounded-xl flex items-center justify-center text-white shrink-0">
            <Tag size={18} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Homepage Promo Banner</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              The dark blue block under the brand logos (e.g. Winter Sale).
            </p>
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-200 cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => set("isActive", e.target.checked)}
            className="h-4 w-4 accent-indigo-600"
          />
          Show on homepage
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Small label</label>
          <input
            className={inputClass}
            value={form.label}
            maxLength={60}
            onChange={(e) => set("label", e.target.value)}
            placeholder="Winter sale"
          />
        </div>
        <div>
          <label className={labelClass}>Title *</label>
          <input
            className={inputClass}
            value={form.title}
            maxLength={120}
            onChange={(e) => set("title", e.target.value)}
            placeholder="Save big on pro gaming gear"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelClass}>Description</label>
          <textarea
            className={inputClass}
            rows={2}
            value={form.text}
            maxLength={250}
            onChange={(e) => set("text", e.target.value)}
            placeholder="Keyboards, mice, headsets and monitors at limited-time prices."
          />
        </div>
        <div>
          <label className={labelClass}>Button text</label>
          <input
            className={inputClass}
            value={form.buttonText}
            maxLength={40}
            onChange={(e) => set("buttonText", e.target.value)}
            placeholder="Shop the sale"
          />
        </div>
        <div>
          <label className={labelClass}>Button link</label>
          <input
            className={inputClass}
            value={form.link}
            maxLength={500}
            onChange={(e) => set("link", e.target.value)}
            placeholder="/sale or /products/your-product-slug"
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>Product photo / banner image</label>
        <p className="text-[11px] text-gray-500 dark:text-gray-400 mb-2">
          Best: transparent PNG or WebP, about 1200 × 900 px. It appears on the right (desktop) or below the text (phone).
        </p>
        <CloudinaryUpload
          value={form.image}
          onChange={(url) => set("image", url)}
          onRemove={() => set("image", "")}
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={onSave}
          disabled={saving}
          className="flex items-center gap-2 px-5 py-2 bg-gray-900 text-white text-sm font-medium rounded-xl hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md dark:shadow-none cursor-pointer"
        >
          {saving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
          Save promo banner
        </button>
      </div>
    </div>
  );
}
