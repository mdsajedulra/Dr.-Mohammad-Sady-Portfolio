import { Collection, Field, SETTING_FIELDS, dataKeys, fieldKeys } from "./schema";

const MAX = 10000;

function clean(field: Field | undefined, v: unknown): unknown {
  const type = field?.type || "text";
  if (type === "boolean") {
    if (typeof v === "string") return ["1", "true", "yes", "y", "on"].includes(v.trim().toLowerCase());
    return !!v;
  }
  if (type === "image") {
    const n = Number(v);
    return Number.isInteger(n) && n > 0 ? n : "";
  }
  if (type === "number") {
    if (v === "" || v == null) return "";
    const n = Number(v);
    return Number.isFinite(n) ? n : "";
  }
  if (v == null) return "";
  let s = String(v).slice(0, MAX);
  s = type === "textarea" ? s.replace(/\r\n/g, "\n").trim() : s.replace(/\s+/g, " ").trim();
  if ((type === "url") && s && !/^(https?:\/\/|\/|mailto:|tel:)/i.test(s)) s = `https://${s}`;
  if (type === "url" && /^javascript:/i.test(s)) s = "";
  return s;
}

function fieldFor(fields: Field[], key: string) {
  return fields.find((f) => f.name === key) || fields.find((f) => fieldKeys(f).includes(key));
}

/** Keeps only fields the collection knows, coerced to the right type. */
export function cleanEntry(c: Collection, input: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const k of dataKeys(c)) {
    if (!(k in input)) continue;
    out[k] = clean(fieldFor(c.fields, k), input[k]);
  }
  return out;
}

export function cleanSettings(input: Record<string, unknown>) {
  const keys = SETTING_FIELDS.flatMap(fieldKeys);
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    if (!(k in input)) continue;
    out[k] = clean(fieldFor(SETTING_FIELDS, k), input[k]);
  }
  return out;
}

export function missingRequired(c: Collection, data: Record<string, unknown>) {
  return c.fields.filter((f) => f.required && (data[f.name] === "" || data[f.name] == null)).map((f) => f.label);
}
