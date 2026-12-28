import { adminConfigured, checkPassword, createSession, loginAllowed } from "@/lib/auth";

export async function POST(req: Request) {
  if (!adminConfigured()) {
    return Response.json({ error: "ADMIN_PASSWORD is not set on the server (at least 8 characters)." }, { status: 503 });
  }
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (!loginAllowed(ip)) return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (!password || !checkPassword(password)) return Response.json({ error: "Wrong password." }, { status: 401 });
  // Mark the cookie secure whenever the site is reached over https (directly or behind a proxy).
  const proto = req.headers.get("x-forwarded-proto") || new URL(req.url).protocol.replace(":", "");
  await createSession(proto.split(",")[0].trim() === "https");
  return Response.json({ ok: true });
}
