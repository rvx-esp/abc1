import { createHmac, timingSafeEqual } from "crypto";

const sign = (email: string) =>
  createHmac("sha256", process.env.BETTER_AUTH_SECRET || "").update(`unsubscribe:${email}`).digest("hex");

export const unsubscribeToken = sign;

export function isValidToken(email: string, token: string) {
  const expected = Buffer.from(sign(email));
  const given = Buffer.from(token);
  return !!process.env.BETTER_AUTH_SECRET && given.length === expected.length && timingSafeEqual(given, expected);
}
