import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { DEFAULT_SECTIONS, SectionConfig } from "@/lib/schema";

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { sections?: SectionConfig[] } | null;
  if (!Array.isArray(body?.sections)) return Response.json({ error: "Bad request" }, { status: 400 });
  const known = new Set(DEFAULT_SECTIONS.map((s) => s.key));
  const seen = new Set<string>();
  const list: SectionConfig[] = [];
  for (const s of body.sections) {
    if (!known.has(s.key) || seen.has(s.key)) continue;
    seen.add(s.key);
    const d = DEFAULT_SECTIONS.find((x) => x.key === s.key)!;
    list.push({
      key: s.key,
      enabled: !!s.enabled,
      title: String(s.title || d.title).slice(0, 120),
      title_bn: String(s.title_bn || "").slice(0, 120),
      title_zh: String(s.title_zh || "").slice(0, 120),
    });
  }
  for (const d of DEFAULT_SECTIONS) if (!seen.has(d.key)) list.push(d);
  const p = await db();
  await p.query("INSERT INTO settings (k, v) VALUES ('sections', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [JSON.stringify(list)]);
  return Response.json({ ok: true, sections: list });
}
