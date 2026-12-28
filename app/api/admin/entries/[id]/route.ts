import { requireAdmin } from "@/lib/auth";
import { db, parseJson } from "@/lib/db";
import { getCollection } from "@/lib/schema";
import { cleanEntry, missingRequired } from "@/lib/sanitize";

type Ctx = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = Number((await params).id);
  const body = (await req.json().catch(() => null)) as { data?: Record<string, unknown>; visible?: boolean } | null;
  const p = await db();
  const [rows] = await p.query("SELECT collection, data FROM entries WHERE id = ?", [id]);
  const row = (rows as { collection: string; data: unknown }[])[0];
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  const c = getCollection(row.collection);
  if (!c || !body) return Response.json({ error: "Bad request" }, { status: 400 });
  if (body.data) {
    const data = { ...parseJson<Record<string, unknown>>(row.data, {}), ...cleanEntry(c, body.data) };
    const missing = missingRequired(c, data);
    if (missing.length) return Response.json({ error: `Please fill in: ${missing.join(", ")}` }, { status: 400 });
    await p.query("UPDATE entries SET data = ? WHERE id = ?", [JSON.stringify(data), id]);
  }
  if (typeof body.visible === "boolean") await p.query("UPDATE entries SET visible = ? WHERE id = ?", [body.visible ? 1 : 0, id]);
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = Number((await params).id);
  const p = await db();
  await p.query("DELETE FROM entries WHERE id = ?", [id]);
  return Response.json({ ok: true });
}
