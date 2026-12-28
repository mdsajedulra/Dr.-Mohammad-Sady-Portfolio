import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCollection } from "@/lib/schema";
import { cleanEntry, missingRequired } from "@/lib/sanitize";

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { collection?: string; data?: Record<string, unknown>; visible?: boolean } | null;
  const c = getCollection(String(body?.collection || ""));
  if (!c || !body?.data) return Response.json({ error: "Bad request" }, { status: 400 });
  const data = cleanEntry(c, body.data);
  const missing = missingRequired(c, data);
  if (missing.length) return Response.json({ error: `Please fill in: ${missing.join(", ")}` }, { status: 400 });
  const p = await db();
  const [m] = await p.query("SELECT COALESCE(MAX(sort), 0) AS s FROM entries WHERE collection = ?", [c.key]);
  const sort = Number((m as { s: number }[])[0].s) + 10;
  const [r] = await p.query("INSERT INTO entries (collection, data, sort, visible) VALUES (?, ?, ?, ?)", [
    c.key,
    JSON.stringify(data),
    sort,
    body.visible === false ? 0 : 1,
  ]);
  return Response.json({ ok: true, id: (r as { insertId: number }).insertId, sort });
}
