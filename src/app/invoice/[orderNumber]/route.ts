import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { invoiceHtml } from "@/lib/invoice";

export async function GET(_req: Request, { params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return new Response("Please sign in to view this invoice.", { status: 401 });

  const order = await prisma.order.findUnique({ where: { orderNumber }, include: { items: true } });
  const role = (session.user as { role?: string }).role ?? "";
  const isStaff = ["SUPER_ADMIN", "MANAGER"].includes(role);
  if (!order || (!isStaff && order.userId !== session.user.id)) {
    return new Response("Invoice not found", { status: 404 });
  }

  const button = `<p class="no-print" style="text-align:center;"><button onclick="window.print()" style="background:#0b0c14;color:#fff;border:0;border-radius:8px;padding:10px 22px;cursor:pointer;">Print / Save as PDF</button></p>`;
  const html = invoiceHtml(
    {
      ...order,
      date: order.createdAt,
      discount: order.discountAmount,
      shipping: order.shippingAmount,
      tax: order.taxAmount,
      total: order.totalAmount,
    },
    "/logo-full.png",
    button,
  );
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store" },
  });
}
