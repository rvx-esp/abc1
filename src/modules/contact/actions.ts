"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authRatelimit } from "@/lib/ratelimit";
import { sendContactEmail } from "@/lib/email";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  subject: z.string().trim().max(200),
  message: z.string().trim().min(1).max(5000),
});

export async function sendContactMessage(input: z.input<typeof schema>) {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Please check the form and try again." };

  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const { success } = await authRatelimit.limit(`contact:${ip}`);
    if (!success) return { success: false, error: "Too many messages. Please try again later." };
  } catch {
    // Upstash not configured
  }

  try {
    await prisma.contactMessage.create({ data: parsed.data });
  } catch (error) {
    console.error("Contact message failed:", error);
    return { success: false, error: "Could not send your message. Please try again." };
  }
  await sendContactEmail(parsed.data);
  return { success: true, error: "" };
}
