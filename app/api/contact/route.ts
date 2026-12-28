import { db } from "@/lib/db";
import { getSettings } from "@/lib/content";

const recent = new Map<string, number[]>();

function clip(v: unknown, n: number) {
  return typeof v === "string" ? v.trim().slice(0, n) : "";
}

export async function POST(req: Request) {
  const s = await getSettings();
  if (s.form_enabled === false) return Response.json({ error: "Form is off" }, { status: 403 });
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  if (body.website) return Response.json({ ok: true }); // honeypot: pretend success
  const name = clip(body.name, 150);
  const text = clip(body.body, 5000);
  if (!name || !text) return Response.json({ error: "Name and message are required" }, { status: 400 });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  const now = Date.now();
  const list = (recent.get(ip) || []).filter((t) => now - t < 60 * 60 * 1000);
  if (list.length >= 5) return Response.json({ error: "Too many messages" }, { status: 429 });
  list.push(now);
  recent.set(ip, list);

  const p = await db();
  await p.query("INSERT INTO messages (name, email, phone, subject, body) VALUES (?, ?, ?, ?, ?)", [
    name,
    clip(body.email, 190) || null,
    clip(body.phone, 60) || null,
    clip(body.subject, 200) || null,
    text,
  ]);
  return Response.json({ ok: true });
}
