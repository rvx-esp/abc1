"use client";

import { useActionState } from "react";
import { askQuestion, requestStockAlert } from "./actions";

const field = "rounded-lg border border-gray-200 px-3 py-2 text-sm";
const button = "rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60";
const initial = { ok: false, message: "" };

export function StockAlertForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(requestStockAlert.bind(null, productId), initial);
  return (
    <form action={action} className="mx-auto max-w-7xl px-4 py-4 flex flex-wrap items-center gap-2">
      <label htmlFor="stock-email" className="font-semibold text-sm">Out of stock. Email me when it is back:</label>
      <input id="stock-email" name="email" type="email" required className={field} placeholder="you@example.com" />
      <button disabled={pending} className={button}>Notify me</button>
      {state.message && <p role="status" className="w-full text-sm">{state.message}</p>}
    </form>
  );
}

export function QuestionForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState(askQuestion.bind(null, productId), initial);
  return (
    <form action={action} className="space-y-2">
      <input name="name" required maxLength={60} aria-label="Your name" placeholder="Your name" className={`${field} w-full sm:w-64`} />
      <textarea name="question" required minLength={5} maxLength={500} rows={3} aria-label="Your question" placeholder="Ask about this product" className={`${field} w-full`} />
      <button disabled={pending} className={button}>Ask</button>
      {state.message && <p role="status" className="text-sm">{state.message}</p>}
    </form>
  );
}
