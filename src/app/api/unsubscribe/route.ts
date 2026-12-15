import { prisma } from "@/lib/prisma";
import { escapeHtml } from "@/lib/validation";
import { isValidToken } from "@/modules/newsletter/token";

const page = (body: string, status = 200) =>
  new Response(`<!doctype html><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;text-align:center;padding:48px 16px">${body}`, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });

function read(req: Request) {
  const q = new URL(req.url).searchParams;
  const email = q.get("email") ?? "";
  return isValidToken(email, q.get("token") ?? "") ? email : null;
}

// GET only asks for confirmation, so email link scanners cannot unsubscribe people.
export function GET(req: Request) {
  const email = read(req);
  if (!email) return page("This link is not valid.", 400);
  return page(`<p>Unsubscribe ${escapeHtml(email)}?</p><form method="post"><button>Unsubscribe</button></form>`);
}

export async function POST(req: Request) {
  const email = read(req);
  if (!email) return page("This link is not valid.", 400);
  await prisma.newsletterSubscriber.deleteMany({ where: { email } });
  return page("You have been unsubscribed.");
}
