import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/content";
import { cleanSettings } from "@/lib/sanitize";

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { data?: Record<string, unknown> } | null;
  if (!body?.data) return Response.json({ error: "Bad request" }, { status: 400 });
  const merged = { ...(await getSettings()), ...cleanSettings(body.data) };
  const p = await db();
  await p.query("INSERT INTO settings (k, v) VALUES ('site', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [JSON.stringify(merged)]);
  return Response.json({ ok: true, data: merged });
}
