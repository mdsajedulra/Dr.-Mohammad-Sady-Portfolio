import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

const MAX = 6 * 1024 * 1024;

function sniff(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return "image/webp";
  if (b.subarray(0, 3).toString() === "GIF") return "image/gif";
  return null;
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return Response.json({ error: "No file" }, { status: 400 });
  if (file.size > MAX) return Response.json({ error: "Image is larger than 6 MB." }, { status: 400 });
  const buf = Buffer.from(await file.arrayBuffer());
  const mime = sniff(buf);
  if (!mime) return Response.json({ error: "Please upload a JPG, PNG, WebP or GIF image." }, { status: 400 });
  const width = Number(form?.get("width")) || null;
  const height = Number(form?.get("height")) || null;
  const p = await db();
  const [r] = await p.query("INSERT INTO media (name, mime, size, width, height, body) VALUES (?, ?, ?, ?, ?, ?)", [
    String(file.name || "image").slice(0, 250),
    mime,
    buf.length,
    width,
    height,
    buf,
  ]);
  return Response.json({ ok: true, id: (r as { insertId: number }).insertId });
}
