import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { updateReturn } from "@/modules/returns/actions";

export const dynamic = "force-dynamic";

export default async function ReturnsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role ?? "";
  if (!["SUPER_ADMIN", "MANAGER"].includes(role)) redirect("/admin");

  const requests = await prisma.returnRequest.findMany({
    include: { order: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Return requests</h1>
      {requests.length === 0 && <p className="opacity-60">No return requests yet.</p>}
      {requests.map((r) => (
        <article key={r.id} className="rounded-xl border p-4 space-y-2 text-sm">
          <p className="font-semibold">#{r.order.orderNumber} · {r.order.name} · {r.order.phone} · {formatPrice(r.order.totalAmount)}</p>
          <p className="whitespace-pre-wrap break-words">{r.reason}</p>
          <form action={updateReturn.bind(null, r.id)} className="flex flex-wrap gap-2">
            <select name="status" defaultValue={r.status} className="rounded-lg border bg-transparent p-2">
              {["PENDING", "APPROVED", "REJECTED", "COMPLETED"].map((s) => <option key={s}>{s}</option>)}
            </select>
            <input name="note" defaultValue={r.adminNote ?? ""} maxLength={500} placeholder="Note to customer" className="flex-1 min-w-40 rounded-lg border bg-transparent p-2" />
            <button className="rounded-lg bg-indigo-600 px-4 font-semibold text-white">Save</button>
          </form>
        </article>
      ))}
    </div>
  );
}
