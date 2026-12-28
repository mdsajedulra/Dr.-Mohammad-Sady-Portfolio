import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const p = await db();
  await p.query("DELETE FROM media WHERE id = ?", [Number((await params).id)]);
  return Response.json({ ok: true });
}
