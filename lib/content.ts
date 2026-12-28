import { cache } from "react";
import { db, parseJson } from "./db";
import { DEFAULT_SECTIONS, SectionConfig } from "./schema";

export type Data = Record<string, unknown>;
export interface Entry {
  id: number;
  collection: string;
  data: Data;
  sort: number;
  visible: boolean;
}

export const getSettings = cache(async (): Promise<Data> => {
  const p = await db();
  const [rows] = await p.query("SELECT v FROM settings WHERE k = 'site'");
  const r = (rows as { v: unknown }[])[0];
  return parseJson<Data>(r?.v, {});
});

/** Interface text the admin has changed, by language: { en: {...}, bn: {...}, zh: {...} }. */
export const getUiText = cache(async (): Promise<Record<string, Record<string, string>>> => {
  const p = await db();
  const [rows] = await p.query("SELECT v FROM settings WHERE k = 'ui_text'");
  return parseJson<Record<string, Record<string, string>>>((rows as { v: unknown }[])[0]?.v, {});
});

export async function getSections(): Promise<SectionConfig[]> {
  const p = await db();
  const [rows] = await p.query("SELECT v FROM settings WHERE k = 'sections'");
  const saved = parseJson<SectionConfig[]>((rows as { v: unknown }[])[0]?.v, []);
  // Keep saved order, and add any section introduced by a later version of the site.
  const keys = new Set(saved.map((s) => s.key));
  const merged = saved.filter((s) => DEFAULT_SECTIONS.some((d) => d.key === s.key));
  for (const d of DEFAULT_SECTIONS) if (!keys.has(d.key)) merged.push(d);
  return merged;
}

function rowToEntry(r: { id: number; collection: string; data: unknown; sort: number; visible: number }): Entry {
  return { id: r.id, collection: r.collection, data: parseJson<Data>(r.data, {}), sort: r.sort, visible: !!r.visible };
}

export async function getEntries(collection: string, opts: { includeHidden?: boolean } = {}): Promise<Entry[]> {
  const p = await db();
  const [rows] = await p.query(
    `SELECT id, collection, data, sort, visible FROM entries WHERE collection = ? ${
      opts.includeHidden ? "" : "AND visible = 1"
    } ORDER BY sort ASC, id ASC`,
    [collection]
  );
  return (rows as never[]).map(rowToEntry);
}

export async function getAllPublic(): Promise<Record<string, Entry[]>> {
  const p = await db();
  const [rows] = await p.query(
    "SELECT id, collection, data, sort, visible FROM entries WHERE visible = 1 ORDER BY sort ASC, id ASC"
  );
  const out: Record<string, Entry[]> = {};
  for (const r of rows as never[]) {
    const e = rowToEntry(r);
    (out[e.collection] ||= []).push(e);
  }
  return out;
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function bookSlug(e: Entry) {
  const s = String(e.data.slug || "").trim();
  return s ? slugify(s) : slugify(String(e.data.title || `book-${e.id}`)) || `book-${e.id}`;
}

export function mediaUrl(id: unknown) {
  const n = Number(id);
  return Number.isFinite(n) && n > 0 ? `/media/${n}` : "";
}
