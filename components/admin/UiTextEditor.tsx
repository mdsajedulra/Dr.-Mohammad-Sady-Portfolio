"use client";

import { useCallback, useState } from "react";
import { Btn, PageHead, Toast, api } from "./ui";
import { DEFAULT_UI, UI_KEYS, UI_LABELS } from "@/lib/ui-text";
import { LANG_CODES, LANG_INFO, type Lang } from "@/lib/i18n-langs";

type Text = Record<string, Record<string, string>>;

const FONT: Record<Lang, string> = { en: "", bn: "font-bn", zh: "zh" };

export default function UiTextEditor({ initial }: { initial: Text }) {
  const [text, setText] = useState<Text>(initial || {});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [filter, setFilter] = useState("");
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" }>({ msg: "", kind: "ok" });
  const clear = useCallback(() => setToast({ msg: "", kind: "ok" }), []);

  function set(l: Lang, k: string, v: string) {
    setText((t) => ({ ...t, [l]: { ...(t[l] || {}), [k]: v } }));
    setDirty(true);
  }

  async function save() {
    setSaving(true);
    try {
      const r = await api<{ text: Text }>("/api/admin/ui-text", "PUT", { text });
      setText(r.text || {});
      setDirty(false);
      setToast({ msg: "Site text saved", kind: "ok" });
    } catch (e) {
      setToast({ msg: (e as Error).message, kind: "err" });
    } finally {
      setSaving(false);
    }
  }

  const q = filter.trim().toLowerCase();
  const keys = UI_KEYS.filter(
    (k) =>
      !q ||
      UI_LABELS[k].toLowerCase().includes(q) ||
      LANG_CODES.some((l) => `${text[l]?.[k] || ""} ${DEFAULT_UI[l][k]}`.toLowerCase().includes(q))
  );

  return (
    <div>
      <PageHead
        title="Site text"
        desc="Buttons, labels and small lines of the website in English, Bangla and Chinese. The grey text in a box is the built-in wording: type in the box to change it, or empty it to go back to the built-in wording."
      >
        <Btn kind="primary" onClick={save} disabled={saving || !dirty}>
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Btn>
      </PageHead>
      <input className="admin-input mb-4 max-w-sm" placeholder="Search…" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-[1fr_1fr_1fr_1fr] gap-3 border-b border-line bg-paper-2/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted md:grid">
          <span>Where it shows</span>
          {LANG_CODES.map((l) => (
            <span key={l}>{LANG_INFO[l].name}</span>
          ))}
        </div>
        {keys.map((k) => (
          <div key={k} className="grid items-start gap-3 border-b border-line px-4 py-3 last:border-b-0 md:grid-cols-[1fr_1fr_1fr_1fr]">
            <span className="pt-2 text-sm text-ink-2">{UI_LABELS[k]}</span>
            {LANG_CODES.map((l) => (
              <label key={l} className="block">
                <span className="mb-1 block text-[11px] uppercase tracking-wider text-muted md:hidden">{LANG_INFO[l].name}</span>
                <input
                  className={`admin-input ${FONT[l]}`}
                  value={text[l]?.[k] || ""}
                  placeholder={DEFAULT_UI[l][k]}
                  onChange={(e) => set(l, k, e.target.value)}
                />
              </label>
            ))}
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 mt-6 flex justify-end border-t border-line bg-paper/90 py-4 backdrop-blur">
        <Btn kind="primary" onClick={save} disabled={saving || !dirty}>
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Btn>
      </div>
      <Toast msg={toast.msg} kind={toast.kind} onDone={clear} />
    </div>
  );
}
