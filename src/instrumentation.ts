// Posts unhandled server errors to a Discord/Slack webhook when ERROR_WEBHOOK_URL is set.
export async function onRequestError(error: unknown, request: { path: string; method: string }) {
  const url = process.env.ERROR_WEBHOOK_URL;
  if (!url) return;
  const path = request.path.split("?")[0]; // query strings can hold emails and tokens
  const text = `GAMZKIT error: ${request.method} ${path}\n${error instanceof Error ? error.message : String(error)}`.slice(0, 1800);
  await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: text, text }),
  }).catch(() => {});
}
