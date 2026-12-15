import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { updateRefund } from "@/modules/orders/actions";

export const dynamic = "force-dynamic";

export default async function RefundsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role ?? "";
  if (!["SUPER_ADMIN", "MANAGER"].includes(role)) redirect("/admin");

  const refunds = await prisma.refund.findMany({ include: { order: true }, orderBy: { createdAt: "desc" }, take: 100 });
  const field = "rounded-lg border bg-transparent p-2";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Refunds</h1>
      <p className="text-sm opacity-70">Send the money from bKash, Nagad or Stripe first, then record it here. This page does not transfer money.</p>
      {refunds.length === 0 && <p className="opacity-60">No refunds.</p>}
      {refunds.map((r) => (
        <article key={r.id} className="rounded-xl border p-4 space-y-2 text-sm">
          <p className="font-semibold">#{r.order.orderNumber} · {r.order.name} · {r.order.phone} · {r.order.paymentMethod} · {formatPrice(r.amount)} · {r.status}</p>
          <p className="opacity-70">{r.note}{r.reference && ` · Ref: ${r.reference}`}</p>
          {r.status === "PENDING" && (
            <form action={updateRefund.bind(null, r.id)} className="flex flex-wrap gap-2">
              <input name="amount" type="number" step="0.01" min="0.01" max={r.order.totalAmount} defaultValue={r.amount} className={field} />
              <input name="reference" maxLength={100} placeholder="Refund TrxID / reference" className={field} />
              <select name="status" className={field}>
                <option value="COMPLETED">Refunded</option>
                <option value="REJECTED">Reject</option>
              </select>
              <button className="rounded-lg bg-indigo-600 px-4 font-semibold text-white">Save</button>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
