import { prisma } from "@/lib/prisma";
import { QuestionForm } from "./product-forms";

export async function ProductQA({ productId }: { productId: string }) {
  const items = await prisma.question.findMany({
    where: { productId, answer: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return (
    <section className="mx-auto max-w-7xl px-4 py-8 space-y-4">
      <h2 className="text-xl font-bold">Questions &amp; answers</h2>
      {items.map((q) => (
        <div key={q.id} className="rounded-xl border border-gray-100 p-4 text-sm">
          <p className="font-semibold break-words">Q: {q.question} <span className="font-normal text-gray-500">({q.name})</span></p>
          <p className="mt-1 whitespace-pre-wrap break-words">A: {q.answer}</p>
        </div>
      ))}
      <QuestionForm productId={productId} />
    </section>
  );
}
