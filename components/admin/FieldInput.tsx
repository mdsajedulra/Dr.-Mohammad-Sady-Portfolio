"use client";

import ImageField from "./ImageField";
import { fieldLangs, type Field } from "@/lib/schema";

type Data = Record<string, unknown>;
type Variant = "en" | "bn" | "zh";

const HINT: Record<Variant, string> = {
  en: "English",
  bn: "Bangla (optional)",
  zh: "Chinese 中文 (optional)",
};
const PLACEHOLDER: Record<Variant, string> = { en: "", bn: "বাংলায় (ঐচ্ছিক)", zh: "中文（可选）" };
const FONT: Record<Variant, string> = { en: "", bn: "font-bn", zh: "zh" };

function Single({
  f,
  name,
  value,
  onChange,
  variant = "en",
}: {
  f: Field;
  name: string;
  value: unknown;
  onChange: (k: string, v: unknown) => void;
  variant?: Variant;
}) {
  const v = value == null ? "" : value;
  const cls = `admin-input ${FONT[variant]}`;
  const ph = variant === "en" ? f.placeholder : PLACEHOLDER[variant];
  switch (f.type) {
    case "textarea":
      return <textarea rows={variant === "en" ? 4 : 3} className={cls} value={String(v)} placeholder={ph} onChange={(e) => onChange(name, e.target.value)} />;
    case "boolean":
      return (
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input type="checkbox" className="h-4 w-4 accent-[#a8322d]" checked={!!v} onChange={(e) => onChange(name, e.target.checked)} />
          {f.label}
        </label>
      );
    case "select":
      return (
        <select className={cls} value={String(v)} onChange={(e) => onChange(name, e.target.value)}>
          <option value="">Choose…</option>
          {f.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    case "image":
      return <ImageField value={v} onChange={(x) => onChange(name, x)} />;
    default:
      return (
        <input
          className={cls}
          type={f.type === "number" ? "number" : f.type === "email" ? "email" : "text"}
          value={String(v)}
          placeholder={ph}
          onChange={(e) => onChange(name, e.target.value)}
        />
      );
  }
}

export default function FieldInput({ f, data, onChange }: { f: Field; data: Data; onChange: (k: string, v: unknown) => void }) {
  if (f.type === "boolean") {
    return (
      <div className="md:col-span-2">
        <Single f={f} name={f.name} value={data[f.name]} onChange={onChange} />
        {f.help ? <p className="mt-1 text-xs text-muted">{f.help}</p> : null}
      </div>
    );
  }
  const langs = fieldLangs(f);
  const wide = f.type === "textarea" || f.type === "image" || langs.length > 0;
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        {f.label}
        {f.required ? <span className="text-cinnabar">*</span> : null}
      </label>
      {langs.length ? (
        <div className={`grid gap-2 ${langs.length > 1 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {(["en", ...langs] as Variant[]).map((l) => {
            const name = l === "en" ? f.name : `${f.name}_${l}`;
            return (
              <div key={l}>
                <Single f={f} name={name} value={data[name]} onChange={onChange} variant={l} />
                <span className="mt-1 block text-[11px] uppercase tracking-wider text-muted">{HINT[l]}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <Single f={f} name={f.name} value={data[f.name]} onChange={onChange} />
      )}
      {f.help ? <p className="mt-1 text-xs text-muted">{f.help}</p> : null}
    </div>
  );
}
