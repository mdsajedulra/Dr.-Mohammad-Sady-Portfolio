import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { read } = (await req.json().catch(() => ({}))) as { read?: boolean };
  const p = await db();
  await p.query("UPDATE messages SET is_read = ? WHERE id = ?", [read ? 1 : 0, Number((await params).id)]);
  return Response.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const p = await db();
  await p.query("DELETE FROM messages WHERE id = ?", [Number((await params).id)]);
  return Response.json({ ok: true });
}
