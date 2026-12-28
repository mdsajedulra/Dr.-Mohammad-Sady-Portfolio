"use client";

import Papa from "papaparse";
import { useMemo, useState } from "react";
import { Btn, PageHead, api } from "./ui";
import { COLLECTIONS, dataKeys, fieldKeys, fieldLangs } from "@/lib/schema";

type Row = Record<string, unknown>;

function norm(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export default function ImportTool({ initialCollection }: { initialCollection: string }) {
  const [key, setKey] = useState(initialCollection);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [mode, setMode] = useState<"upsert" | "add" | "replace">("upsert");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ added: number; updated: number; skipped: number; errors: string[] } | null>(null);
  const [err, setErr] = useState("");

  const c = COLLECTIONS.find((x) => x.key === key)!;
  const importable = c.fields.filter((f) => f.type !== "image");

  // Map each incoming column to a field: by field name, by label, or with spaces/dashes ignored.
  const lookup = useMemo(() => {
    const m = new Map<string, string>();
    for (const k of [...dataKeys(c), "visible"]) m.set(norm(k), k);
    for (const f of c.fields) {
      m.set(norm(f.label), f.name);
      if (fieldLangs(f).includes("bn")) {
        m.set(norm(`${f.label} bn`), `${f.name}_bn`);
        m.set(norm(`${f.label} bangla`), `${f.name}_bn`);
        m.set(norm(`${f.name} bangla`), `${f.name}_bn`);
      }
      if (fieldLangs(f).includes("zh")) {
        m.set(norm(`${f.label} zh`), `${f.name}_zh`);
        m.set(norm(`${f.label} chinese`), `${f.name}_zh`);
        m.set(norm(`${f.name} chinese`), `${f.name}_zh`);
      }
    }
    return m;
  }, [c]);

  const parsed = useMemo(() => {
    const t = text.trim();
    if (!t) return { rows: [] as Row[], unknown: [] as string[], error: "" };
    try {
      let raw: Row[];
      if (t.startsWith("[") || t.startsWith("{")) {
        const j = JSON.parse(t);
        raw = Array.isArray(j) ? j : Array.isArray(j[c.key]) ? j[c.key] : Array.isArray(j.rows) ? j.rows : [j];
      } else {
        const r = Papa.parse<Row>(t, { header: true, skipEmptyLines: true, transformHeader: (h) => h.replace(/^\uFEFF/, "") });
        raw = r.data;
      }
      const unknown = new Set<string>();
      const rows = raw.map((r) => {
        const o: Row = {};
        for (const [h, v] of Object.entries(r || {})) {
          const k = lookup.get(norm(h));
          if (k) o[k] = typeof v === "string" ? v.trim() : v;
          else if (h) unknown.add(h);
        }
        return o;
      });
      return { rows: rows.filter((r) => Object.values(r).some((v) => v !== "" && v != null)), unknown: [...unknown], error: "" };
    } catch (e) {
      return { rows: [], unknown: [], error: `Couldn't read this data: ${(e as Error).message}` };
    }
  }, [text, c, lookup]);

  async function readFile(f: File | undefined) {
    if (!f) return;
    setFileName(f.name);
    setResult(null);
    setText(await f.text());
  }

  async function run() {
    if (mode === "replace" && !confirm(`This deletes all current ${c.label.toLowerCase()} first, then imports ${parsed.rows.length} rows. Continue?`)) return;
    setBusy(true);
    setErr("");
    setResult(null);
    try {
      const j = await api<{ added: number; updated: number; skipped: number; errors: string[] }>("/api/admin/import", "POST", {
        collection: c.key,
        rows: parsed.rows,
        mode,
      });
      setResult(j);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const cols = importable.flatMap(fieldKeys);
  const previewCols = cols.filter((k) => parsed.rows.some((r) => r[k] !== undefined && r[k] !== ""));

  return (
    <div>
      <PageHead title="Bulk import & export" desc="Add or update many items at once from a CSV (Excel, Google Sheets) or JSON file. Download the template, fill it in, and upload it here." />

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="grid content-start gap-4 rounded-2xl border border-line bg-white p-6">
          <label className="text-sm font-medium">What are you importing?</label>
          <select className="admin-input" value={key} onChange={(e) => { setKey(e.target.value); setResult(null); }}>
            {COLLECTIONS.filter((x) => x.key !== "gallery").map((x) => (
              <option key={x.key} value={x.key}>
                {x.label}
              </option>
            ))}
          </select>
          <div className="grid gap-2 text-sm">
            <a className="text-cinnabar hover:underline" href={`/api/admin/export?collection=${c.key}&template=1`}>
              ↓ Download empty CSV template
            </a>
            <a className="text-cinnabar hover:underline" href={`/api/admin/export?collection=${c.key}`}>
              ↓ Export current {c.label.toLowerCase()} (CSV)
            </a>
            <a className="text-cinnabar hover:underline" href={`/api/admin/export?collection=${c.key}&format=json`}>
              ↓ Export current {c.label.toLowerCase()} (JSON)
            </a>
          </div>
          <div className="rounded-xl bg-paper-2/60 p-4 text-xs leading-relaxed text-ink-2">
            <p className="font-semibold text-ink">Columns</p>
            <p className="mt-1 break-words font-mono">{[...cols, "visible"].join(", ")}</p>
            <p className="mt-2">
              Columns ending in <span className="font-mono">_bn</span> are the Bangla versions and{" "}
              <span className="font-mono">_zh</span> the Chinese ones. Rows are matched by{" "}
              <span className="font-mono">{c.matchField}</span> when updating. Images are added later from the editor.
            </p>
          </div>
        </div>

        <div className="grid min-w-0 content-start gap-5 [&>*]:min-w-0">
          <div className="rounded-2xl border border-line bg-white p-6">
            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer rounded-lg bg-ink px-4 py-2 text-sm font-medium text-paper hover:bg-cinnabar">
                Choose CSV or JSON file
                <input type="file" accept=".csv,.json,text/csv,application/json" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} />
              </label>
              <span className="text-sm text-muted">{fileName || "or paste the data below"}</span>
            </div>
            <textarea
              className="admin-input mt-4 font-mono text-xs"
              rows={7}
              placeholder={`title,isbn,year,publisher\nEasy Chinese Grammar,978-984-36-0536-8,2022,Yidai Yilu Publications`}
              value={text}
              onChange={(e) => { setText(e.target.value); setResult(null); }}
            />
            {parsed.error ? <p className="mt-2 text-sm text-cinnabar">{parsed.error}</p> : null}
            {parsed.unknown.length ? (
              <p className="mt-2 text-sm text-[#9a6b1c]">These columns will be ignored: {parsed.unknown.join(", ")}</p>
            ) : null}
          </div>

          {parsed.rows.length ? (
            <div className="rounded-2xl border border-line bg-white p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-2xl font-semibold">Preview · {parsed.rows.length} rows</h2>
                <div className="flex flex-wrap gap-4 text-sm">
                  {([
                    ["upsert", `Update matching, add new`],
                    ["add", "Add all as new"],
                    ["replace", "Replace everything"],
                  ] as const).map(([v, l]) => (
                    <label key={v} className="inline-flex items-center gap-1.5">
                      <input type="radio" name="mode" className="accent-[#a8322d]" checked={mode === v} onChange={() => setMode(v)} />
                      {l}
                    </label>
                  ))}
                </div>
              </div>
              <div className="max-h-[360px] overflow-auto rounded-lg border border-line">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-paper-2">
                    <tr>
                      <th className="px-3 py-2 font-semibold">#</th>
                      {previewCols.map((k) => (
                        <th key={k} className="whitespace-nowrap px-3 py-2 font-semibold">
                          {k}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.rows.slice(0, 50).map((r, i) => (
                      <tr key={i} className="border-t border-line">
                        <td className="px-3 py-2 text-muted">{i + 1}</td>
                        {previewCols.map((k) => (
                          <td key={k} className="max-w-[220px] truncate px-3 py-2">
                            {String(r[k] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Btn kind="primary" onClick={run} disabled={busy}>
                  {busy ? "Importing…" : `Import ${parsed.rows.length} rows`}
                </Btn>
                {err ? <span className="text-sm text-cinnabar">{err}</span> : null}
              </div>
            </div>
          ) : null}

          {result ? (
            <div className="rounded-2xl border border-jade/30 bg-[#f1f6f3] p-6 text-sm">
              <p className="font-semibold text-jade">
                Done: {result.added} added, {result.updated} updated{result.skipped ? `, ${result.skipped} skipped` : ""}.
              </p>
              {result.errors.length ? (
                <ul className="mt-2 list-disc pl-5 text-ink-2">
                  {result.errors.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              ) : null}
              <a href={`/admin/c/${c.key}`} className="mt-3 inline-block text-cinnabar hover:underline">
                Open {c.label.toLowerCase()} →
              </a>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
