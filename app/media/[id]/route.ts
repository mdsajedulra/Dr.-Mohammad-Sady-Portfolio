import { db } from "@/lib/db";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) return new Response("Not found", { status: 404 });
  const p = await db();
  const [rows] = await p.query("SELECT mime, body FROM media WHERE id = ?", [n]);
  const r = (rows as { mime: string; body: Buffer }[])[0];
  if (!r) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(r.body), {
    headers: {
      "content-type": r.mime,
      "cache-control": "public, max-age=31536000, immutable",
      "x-content-type-options": "nosniff",
    },
  });
}
