import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendNewsletter } from "@/lib/email";

export const dynamic = "force-dynamic";

async function send(formData: FormData) {
  "use server";
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role ?? "";
  if (!["SUPER_ADMIN", "MANAGER"].includes(role)) throw new Error("Unauthorized");

  const subject = String(formData.get("subject") ?? "").trim().slice(0, 150);
  const message = String(formData.get("message") ?? "").trim().slice(0, 5000);
  if (!subject || !message) return;
  if (!process.env.RESEND_API_KEY) redirect("/admin/newsletter?result=nokey");

  const list = await prisma.newsletterSubscriber.findMany({ select: { email: true } });
  const sent = await sendNewsletter(list.map((s) => s.email), subject, message);
  redirect(`/admin/newsletter?result=${sent}-of-${list.length}`);
}

export default async function NewsletterPage({ searchParams }: { searchParams: Promise<{ result?: string }> }) {
  const { result } = await searchParams;
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role;
  if (!["SUPER_ADMIN", "MANAGER"].includes(role || "")) redirect("/admin");

  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Newsletter subscribers ({subscribers.length})</h1>
      {result && (
        <p role="status" className="rounded-lg border p-3 text-sm">
          {result === "nokey" ? "Set RESEND_API_KEY first." : `Sent: ${result.replace(/-/g, " ")}`}
        </p>
      )}
      <form action={send} className="space-y-3 rounded-xl border p-4">
        <input name="subject" required maxLength={150} placeholder="Subject" className="w-full rounded-lg border bg-transparent p-2" />
        <textarea name="message" required maxLength={5000} rows={6} placeholder="Message" className="w-full rounded-lg border bg-transparent p-2" />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" required /> Send to all {subscribers.length} subscribers</label>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Send</button>
      </form>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="p-3">Email</th>
              <th className="p-3">Subscribed</th>
            </tr>
          </thead>
          <tbody>
            {subscribers.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="p-3">{s.email}</td>
                <td className="p-3">{s.createdAt.toLocaleDateString("en-GB")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {subscribers.length === 0 && <p className="p-6 text-center opacity-60">No subscribers yet.</p>}
      </div>
    </div>
  );
}
