"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authRatelimit } from "@/lib/ratelimit";

export type NewsletterState = { ok: boolean; message: string };

const schema = z.email().max(254);

export async function subscribeNewsletter(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const parsed = schema.safeParse(String(formData.get("email") ?? "").trim().toLowerCase());
  if (!parsed.success) return { ok: false, message: "Please enter a valid email address." };

  try {
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const { success } = await authRatelimit.limit(`newsletter:${ip}`);
    if (!success) return { ok: false, message: "Too many attempts. Please try again in a minute." };
  } catch {
    // Upstash not configured: allow the request (same fail-open behaviour as proxy.ts)
  }

  try {
    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data },
      create: { email: parsed.data },
      update: {},
    });
  } catch (error) {
    console.error("Newsletter subscribe failed:", error);
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  return { ok: true, message: "Thanks for subscribing!" };
}
