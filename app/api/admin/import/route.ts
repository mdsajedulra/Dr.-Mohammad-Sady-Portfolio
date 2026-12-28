import { requireAdmin } from "@/lib/auth";
import { db, parseJson } from "@/lib/db";
import { getCollection } from "@/lib/schema";
import { cleanEntry, missingRequired } from "@/lib/sanitize";

// Bulk import. mode: "add" (always new rows), "upsert" (update rows whose match field is the same,
// add the rest) or "replace" (delete the collection's rows first).
export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as {
    collection?: string;
    rows?: Record<string, unknown>[];
    mode?: "add" | "upsert" | "replace";
  } | null;
  const c = getCollection(String(body?.collection || ""));
  if (!c || !Array.isArray(body?.rows)) return Response.json({ error: "Bad request" }, { status: 400 });
  if (body.rows.length > 2000) return Response.json({ error: "Up to 2000 rows at a time." }, { status: 400 });
  const mode = body.mode || "upsert";
  const p = await db();
  const conn = await p.getConnection();
  const result = { added: 0, updated: 0, skipped: 0, errors: [] as string[] };
  try {
    await conn.beginTransaction();
    if (mode === "replace") await conn.query("DELETE FROM entries WHERE collection = ?", [c.key]);
    const [existing] = await conn.query("SELECT id, data, sort FROM entries WHERE collection = ?", [c.key]);
    const list = (existing as { id: number; data: unknown; sort: number }[]).map((r) => ({
      id: r.id,
      data: parseJson<Record<string, unknown>>(r.data, {}),
      sort: r.sort,
    }));
    const norm = (v: unknown) => String(v ?? "").replace(/[\s-]/g, "").toLowerCase();
    let sort = list.reduce((m, r) => Math.max(m, r.sort), 0);
    let line = 1;
    for (const raw of body.rows) {
      line += 1;
      const data = cleanEntry(c, raw || {});
      const hidden = ["0", "false", "no", "hidden"].includes(String((raw as Record<string, unknown>)?.visible ?? "").toLowerCase());
      if (missingRequired(c, data).length) {
        result.skipped += 1;
        if (result.errors.length < 20) result.errors.push(`Row ${line}: missing ${missingRequired(c, data).join(", ")}`);
        continue;
      }
      const key = norm(data[c.matchField]);
      const match = mode === "upsert" && key ? list.find((r) => norm(r.data[c.matchField]) === key) : undefined;
      if (match) {
        const merged = { ...match.data, ...Object.fromEntries(Object.entries(data).filter(([, v]) => v !== "")) };
        await conn.query("UPDATE entries SET data = ?, visible = ? WHERE id = ?", [JSON.stringify(merged), hidden ? 0 : 1, match.id]);
        match.data = merged;
        result.updated += 1;
      } else {
        sort += 10;
        const [r] = await conn.query("INSERT INTO entries (collection, data, sort, visible) VALUES (?, ?, ?, ?)", [
          c.key,
          JSON.stringify(data),
          sort,
          hidden ? 0 : 1,
        ]);
        list.push({ id: (r as { insertId: number }).insertId, data, sort });
        result.added += 1;
      }
    }
    await conn.commit();
  } catch (e) {
    await conn.rollback();
    return Response.json({ error: `Import failed: ${(e as Error).message}` }, { status: 500 });
  } finally {
    conn.release();
  }
  return Response.json({ ok: true, ...result });
}
