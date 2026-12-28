"use client";

import { useCallback, useState } from "react";
import { Btn, PageHead, Toast, api } from "./ui";
import type { SectionConfig } from "@/lib/schema";

export default function SectionsEditor({ initial, counts }: { initial: SectionConfig[]; counts: Record<string, number> }) {
  const [list, setList] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" }>({ msg: "", kind: "ok" });
  const clear = useCallback(() => setToast({ msg: "", kind: "ok" }), []);

  const set = (i: number, patch: Partial<SectionConfig>) => setList((l) => l.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, d: -1 | 1) =>
    setList((l) => {
      const j = i + d;
      if (j < 0 || j >= l.length) return l;
      const n = [...l];
      [n[i], n[j]] = [n[j], n[i]];
      return n;
    });

  async function save() {
    setSaving(true);
    try {
      await api("/api/admin/sections", "PUT", { sections: list });
      setToast({ msg: "Sections saved", kind: "ok" });
    } catch (e) {
      setToast({ msg: (e as Error).message, kind: "err" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHead title="Sections" desc="Choose the order of sections on the home page, turn them on or off, and change their headings. A section with no items stays hidden automatically.">
        <Btn kind="primary" onClick={save} disabled={saving}>
          {saving ? "Saving…" : "Save"}
        </Btn>
      </PageHead>
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="hidden grid-cols-[60px_70px_1fr_1fr_140px_70px] gap-3 border-b border-line bg-paper-2/60 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted md:grid">
          <span>Order</span>
          <span>On</span>
          <span>Heading (English)</span>
          <span>Heading (Bangla)</span>
          <span>Heading (Chinese)</span>
          <span>Items</span>
        </div>
        {list.map((s, i) => (
          <div key={s.key} className="grid items-center gap-3 border-b border-line px-4 py-3 last:border-b-0 md:grid-cols-[60px_70px_1fr_1fr_140px_70px]">
            <div className="flex gap-1">
              <button type="button" className="rounded px-2 text-muted hover:bg-paper-2 hover:text-ink" onClick={() => move(i, -1)} aria-label="Move up">
                ▲
              </button>
              <button type="button" className="rounded px-2 text-muted hover:bg-paper-2 hover:text-ink" onClick={() => move(i, 1)} aria-label="Move down">
                ▼
              </button>
            </div>
            <label className="inline-flex items-center gap-2 text-sm">
              <input type="checkbox" className="h-4 w-4 accent-[#a8322d]" checked={s.enabled} onChange={(e) => set(i, { enabled: e.target.checked })} />
              <span className="md:hidden">Show</span>
            </label>
            <input className="admin-input" value={s.title} onChange={(e) => set(i, { title: e.target.value })} />
            <input className="admin-input font-bn" value={s.title_bn} onChange={(e) => set(i, { title_bn: e.target.value })} />
            <input className="admin-input zh" value={s.title_zh} onChange={(e) => set(i, { title_zh: e.target.value })} />
            <span className="text-sm text-muted">{["about", "contact"].includes(s.key) ? "—" : counts[s.key] || 0}</span>
          </div>
        ))}
      </div>
      <Toast msg={toast.msg} kind={toast.kind} onDone={clear} />
    </div>
  );
}
