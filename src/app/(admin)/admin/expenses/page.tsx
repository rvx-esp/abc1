import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { assertStaff } from "@/modules/retail/guard";
import { addExpense, deleteExpense } from "@/modules/retail/actions";

export const dynamic = "force-dynamic";
const field = "rounded-lg border bg-transparent p-2";
const button = "rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white";
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

export default async function ExpensesPage() {
  await assertStaff();
  const expenses = await prisma.expense.findMany({ orderBy: { date: "desc" }, take: 100 });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Expenses</h1>
      <form action={addExpense} className="flex flex-wrap gap-2 rounded-xl border p-4">
        <select name="category" className={field}>
          {["Delivery", "Packaging", "Marketing", "Salary", "Rent", "Software", "Other"].map((c) => <option key={c}>{c}</option>)}
        </select>
        <input name="amount" type="number" min="0.01" step="0.01" required placeholder="Amount" className={field} />
        <input name="date" type="date" required defaultValue={today()} className={field} />
        <input name="note" placeholder="Note" className={`${field} flex-1`} />
        <button className={button}>Add</button>
      </form>
      {expenses.map((e) => (
        <form key={e.id} action={deleteExpense.bind(null, e.id)} className="flex flex-wrap items-center gap-3 rounded-xl border p-3 text-sm">
          <span className="flex-1">{e.date.toLocaleDateString("en-GB")} · {e.category} {e.note && `· ${e.note}`}</span>
          <strong>{formatPrice(e.amount)}</strong>
          <button className="text-red-600">Delete</button>
        </form>
      ))}
    </div>
  );
}
