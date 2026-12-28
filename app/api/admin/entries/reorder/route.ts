import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { collection?: string; ids?: number[] } | null;
  if (!body?.collection || !Array.isArray(body.ids)) return Response.json({ error: "Bad request" }, { status: 400 });
  const p = await db();
  let sort = 0;
  for (const id of body.ids) {
    sort += 10;
    await p.query("UPDATE entries SET sort = ? WHERE id = ? AND collection = ?", [sort, Number(id), body.collection]);
  }
  return Response.json({ ok: true });
}
