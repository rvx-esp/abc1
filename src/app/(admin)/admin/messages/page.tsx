import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const role = (session?.user as { role?: string })?.role;
  if (!["SUPER_ADMIN", "MANAGER"].includes(role || "")) redirect("/admin");

  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Contact messages</h1>
      {messages.length === 0 && <p className="opacity-60">No messages yet.</p>}
      {messages.map((m) => (
        <article key={m.id} className="rounded-xl border p-4 space-y-1">
          <p className="font-semibold">{m.subject || "(no subject)"}</p>
          <p className="text-sm opacity-70">
            {m.name} · <a href={`mailto:${m.email}`} className="underline">{m.email}</a> · {m.createdAt.toLocaleDateString("en-GB")}
          </p>
          <p className="whitespace-pre-wrap break-words text-sm">{m.message}</p>
        </article>
      ))}
    </div>
  );
}
