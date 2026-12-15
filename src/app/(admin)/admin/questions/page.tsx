import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { assertStaff } from "@/modules/retail/guard";
import { notifyBackInStock } from "@/modules/alerts/notify";

export const dynamic = "force-dynamic";

async function reply(id: string, formData: FormData) {
  "use server";
  await assertStaff();
  if (formData.get("intent") === "delete") await prisma.question.delete({ where: { id } });
  else {
    const answer = String(formData.get("answer") ?? "").trim().slice(0, 1000) || null;
    const q = await prisma.question.update({ where: { id }, data: { answer }, include: { product: true } });
    revalidatePath(`/products/${q.product.slug}`);
  }
  revalidatePath("/admin/questions");
}

async function sendAlerts() {
  "use server";
  await assertStaff();
  await notifyBackInStock();
  revalidatePath("/admin/questions");
}

export default async function QuestionsPage() {
  await assertStaff();
  const [questions, waiting] = await Promise.all([
    prisma.question.findMany({ include: { product: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 100 }),
    prisma.stockAlert.count(),
  ]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Questions &amp; stock alerts</h1>
      <form action={sendAlerts} className="flex flex-wrap items-center gap-3 rounded-xl border p-4 text-sm">
        <span>{waiting} back-in-stock request(s) waiting.</span>
        <button className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Send alerts for restocked items</button>
      </form>
      {questions.length === 0 && <p className="opacity-60">No questions yet.</p>}
      {questions.map((q) => (
        <form key={q.id} action={reply.bind(null, q.id)} className="rounded-xl border p-4 space-y-2 text-sm">
          <p className="font-semibold">{q.product.name} · {q.name}{!q.answer && " · unanswered"}</p>
          <p className="break-words">{q.question}</p>
          <textarea name="answer" defaultValue={q.answer ?? ""} maxLength={1000} rows={2} aria-label="Answer" className="w-full rounded-lg border bg-transparent p-2" />
          <div className="flex gap-2">
            <button name="intent" value="save" className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white">Save answer</button>
            <button name="intent" value="delete" className="px-3 text-red-600">Delete</button>
          </div>
        </form>
      ))}
    </div>
  );
}
