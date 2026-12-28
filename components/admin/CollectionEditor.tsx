"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import FieldInput from "./FieldInput";
import { Btn, PageHead, Toast, api } from "./ui";
import type { Collection } from "@/lib/schema";

type Data = Record<string, unknown>;
type Row = { id: number; data: Data; visible: boolean };

export default function CollectionEditor({ c, initial }: { c: Collection; initial: Row[] }) {
  const [rows, setRows] = useState<Row[]>(initial);
  const [editing, setEditing] = useState<{ id: number | null; data: Data; visible: boolean } | null>(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" }>({ msg: "", kind: "ok" });
  const [q, setQ] = useState("");
  const clear = useCallback(() => setToast({ msg: "", kind: "ok" }), []);

  const say = (msg: string, kind: "ok" | "err" = "ok") => setToast({ msg, kind });

  async function save() {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.id) {
        await api(`/api/admin/entries/${editing.id}`, "PUT", { data: editing.data, visible: editing.visible });
        setRows((r) => r.map((x) => (x.id === editing.id ? { ...x, data: { ...x.data, ...editing.data }, visible: editing.visible } : x)));
      } else {
        const j = await api<{ id: number }>("/api/admin/entries", "POST", { collection: c.key, data: editing.data, visible: editing.visible });
        setRows((r) => [...r, { id: j.id, data: editing.data, visible: editing.visible }]);
      }
      setEditing(null);
      say("Saved");
    } catch (e) {
      say((e as Error).message, "err");
    } finally {
      setSaving(false);
    }
  }

  async function toggle(row: Row) {
    try {
      await api(`/api/admin/entries/${row.id}`, "PUT", { visible: !row.visible });
      setRows((r) => r.map((x) => (x.id === row.id ? { ...x, visible: !x.visible } : x)));
    } catch (e) {
      say((e as Error).message, "err");
    }
  }

  async function remove(row: Row) {
    if (!confirm(`Delete "${String(row.data[c.titleField] || "this item")}"? This can't be undone.`)) return;
    try {
      await api(`/api/admin/entries/${row.id}`, "DELETE");
      setRows((r) => r.filter((x) => x.id !== row.id));
      say("Deleted");
    } catch (e) {
      say((e as Error).message, "err");
    }
  }

  async function move(i: number, dir: -1 | 1) {
    const j = i + dir;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    setRows(next);
    try {
      await api("/api/admin/entries/reorder", "POST", { collection: c.key, ids: next.map((r) => r.id) });
    } catch (e) {
      say((e as Error).message, "err");
    }
  }

  const shown = q
    ? rows.filter((r) => JSON.stringify(r.data).toLowerCase().includes(q.toLowerCase()))
    : rows;

  return (
    <div>
      <PageHead title={c.label} desc={c.description}>
        <Link href={`/admin/import?collection=${c.key}`} className="rounded-lg border border-[#d6cbb8] bg-white px-3.5 py-2 text-sm font-medium hover:border-ink">
          Bulk import / export
        </Link>
        <Btn kind="primary" onClick={() => setEditing({ id: null, data: {}, visible: true })}>
          + Add {c.singular.toLowerCase()}
        </Btn>
      </PageHead>

      {rows.length > 6 ? (
        <input className="admin-input mb-4 max-w-sm" placeholder={`Search ${c.label.toLowerCase()}…`} value={q} onChange={(e) => setQ(e.target.value)} />
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {shown.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted">Nothing here yet. Add the first {c.singular.toLowerCase()}.</div>
        ) : null}
        {shown.map((row) => {
          const i = rows.indexOf(row);
          const img = c.fields.find((f) => f.type === "image");
          const imgId = img ? Number(row.data[img.name]) : 0;
          return (
            <div key={row.id} className={`flex items-center gap-4 border-b border-line px-4 py-3 last:border-b-0 ${row.visible ? "" : "bg-[#faf7f2] opacity-60"}`}>
              <div className="flex flex-col">
                <button type="button" className="px-1 text-muted hover:text-ink disabled:opacity-30" disabled={i === 0 || !!q} onClick={() => move(i, -1)} aria-label="Move up">
                  ▲
                </button>
                <button type="button" className="px-1 text-muted hover:text-ink disabled:opacity-30" disabled={i === rows.length - 1 || !!q} onClick={() => move(i, 1)} aria-label="Move down">
                  ▼
                </button>
              </div>
              {img ? (
                <div className="grid h-12 w-10 shrink-0 place-items-center overflow-hidden rounded bg-paper-2 text-[10px] text-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {imgId ? <img src={`/media/${imgId}`} alt="" className="h-full w-full object-cover" /> : "—"}
                </div>
              ) : null}
              <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setEditing({ id: row.id, data: { ...row.data }, visible: row.visible })}>
                <div className="truncate font-medium text-ink">{String(row.data[c.titleField] || "(untitled)")}</div>
                {c.subtitleField ? <div className="truncate text-sm text-muted">{String(row.data[c.subtitleField] || "")}</div> : null}
              </button>
              {!row.visible ? <span className="rounded-full bg-paper-2 px-2 py-0.5 text-xs text-muted">Hidden</span> : null}
              <div className="flex shrink-0 gap-1">
                <Btn kind="ghost" onClick={() => setEditing({ id: row.id, data: { ...row.data }, visible: row.visible })}>
                  Edit
                </Btn>
                <Btn kind="ghost" onClick={() => toggle(row)}>
                  {row.visible ? "Hide" : "Show"}
                </Btn>
                <Btn kind="danger" onClick={() => remove(row)}>
                  Delete
                </Btn>
              </div>
            </div>
          );
        })}
      </div>

      {editing ? (
        <div className="fixed inset-0 z-40 flex justify-end bg-black/25" onClick={() => !saving && setEditing(null)}>
          <div className="h-full w-full max-w-3xl overflow-y-auto bg-paper p-6 shadow-2xl md:p-8" onClick={(e) => e.stopPropagation()}>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-serif text-3xl font-semibold">{editing.id ? `Edit ${c.singular.toLowerCase()}` : `New ${c.singular.toLowerCase()}`}</h2>
              <button type="button" className="text-2xl text-muted hover:text-ink" onClick={() => setEditing(null)} aria-label="Close">
                ×
              </button>
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              {c.fields.map((f) => (
                <FieldInput key={f.name} f={f} data={editing.data} onChange={(k, v) => setEditing((e) => (e ? { ...e, data: { ...e.data, [k]: v } } : e))} />
              ))}
              <label className="inline-flex items-center gap-2 text-sm md:col-span-2">
                <input type="checkbox" className="h-4 w-4 accent-[#a8322d]" checked={editing.visible} onChange={(e) => setEditing((x) => (x ? { ...x, visible: e.target.checked } : x))} />
                Visible on the website
              </label>
            </div>
            <div className="sticky bottom-0 mt-8 flex gap-2 border-t border-line bg-paper py-4">
              <Btn kind="primary" onClick={save} disabled={saving}>
                {saving ? "Saving…" : "Save"}
              </Btn>
              <Btn onClick={() => setEditing(null)}>Cancel</Btn>
            </div>
          </div>
        </div>
      ) : null}
      <Toast msg={toast.msg} kind={toast.kind} onDone={clear} />
    </div>
  );
}
