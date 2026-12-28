import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { LANG_CODES } from "@/lib/i18n-langs";
import { UI_KEYS } from "@/lib/ui-text";

// Saves the admin's own wording for buttons and labels, per language.
// An empty box is not stored, so the built-in text shows again.
export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = (await req.json().catch(() => null)) as { text?: Record<string, Record<string, unknown>> } | null;
  if (!body?.text || typeof body.text !== "object") return Response.json({ error: "Bad request" }, { status: 400 });
  const out: Record<string, Record<string, string>> = {};
  for (const l of LANG_CODES) {
    const src = body.text[l];
    if (!src || typeof src !== "object") continue;
    for (const k of UI_KEYS) {
      const v = src[k];
      if (typeof v !== "string") continue;
      const clean = v.replace(/\s+/g, " ").trim().slice(0, 500);
      if (clean) (out[l] ||= {})[k] = clean;
    }
  }
  const p = await db();
  await p.query("INSERT INTO settings (k, v) VALUES ('ui_text', ?) ON DUPLICATE KEY UPDATE v = VALUES(v)", [JSON.stringify(out)]);
  return Response.json({ ok: true, text: out });
}
