import { cookies } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { COOKIE, parseAttribution } from "@/modules/analytics/attribution";

const body = z.object({ type: z.enum(["visit", "product", "cart", "checkout"]) });

export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  const who = parseAttribution((await cookies()).get(COOKIE)?.value);
  if (parsed.success && who) {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());
    await prisma.visitEvent
      .createMany({ data: [{ ...who, type: parsed.data.type, day }], skipDuplicates: true })
      .catch(() => {});
  }
  return new Response(null, { status: 204 });
}
