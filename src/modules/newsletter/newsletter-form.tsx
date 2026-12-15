"use client";

import { useActionState } from "react";
import { subscribeNewsletter } from "./actions";

export function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeNewsletter, { ok: false, message: "" });

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12 rounded-2xl border border-zinc-800 p-6">
      <div>
        <h3 className="text-white font-semibold">Join our newsletter</h3>
        <p className="text-sm text-zinc-500">Get new arrivals and deals in your inbox.</p>
      </div>
      <form action={action} className="w-full md:max-w-md">
        <div className="flex gap-2">
          <input
            type="email"
            name="email"
            required
            aria-label="Email address"
            placeholder="you@example.com"
            className="min-w-0 flex-1 h-11 rounded-xl bg-zinc-900 border border-zinc-800 px-4 text-sm text-white outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {pending ? "Saving..." : "Subscribe"}
          </button>
        </div>
        {state.message && (
          <p role="status" className={`mt-2 text-sm ${state.ok ? "text-emerald-400" : "text-red-400"}`}>
            {state.message}
          </p>
        )}
      </form>
    </div>
  );
}
