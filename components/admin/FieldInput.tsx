"use client";

import ImageField from "./ImageField";
import type { Field } from "@/lib/schema";

type Data = Record<string, unknown>;

function Single({ f, name, value, onChange, bn }: { f: Field; name: string; value: unknown; onChange: (k: string, v: unknown) => void; bn?: boolean }) {
  const v = value == null ? "" : value;
  const cls = `admin-input ${bn ? "font-bn" : ""}`;
  switch (f.type) {
    case "textarea":
      return <textarea rows={bn ? 3 : 4} className={cls} value={String(v)} placeholder={bn ? "বাংলায় (ঐচ্ছিক)" : f.placeholder} onChange={(e) => onChange(name, e.target.value)} />;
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
          placeholder={bn ? "বাংলায় (ঐচ্ছিক)" : f.placeholder}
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
      </div>
    );
  }
  const wide = f.type === "textarea" || f.type === "image" || f.bn;
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      <label className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink">
        {f.label}
        {f.required ? <span className="text-cinnabar">*</span> : null}
      </label>
      {f.bn ? (
        <div className="grid gap-2 md:grid-cols-2">
          <div>
            <Single f={f} name={f.name} value={data[f.name]} onChange={onChange} />
            <span className="mt-1 block text-[11px] uppercase tracking-wider text-muted">English</span>
          </div>
          <div>
            <Single f={f} name={`${f.name}_bn`} value={data[`${f.name}_bn`]} onChange={onChange} bn />
            <span className="mt-1 block text-[11px] uppercase tracking-wider text-muted">Bangla (optional)</span>
          </div>
        </div>
      ) : (
        <Single f={f} name={f.name} value={data[f.name]} onChange={onChange} />
      )}
      {f.help ? <p className="mt-1 text-xs text-muted">{f.help}</p> : null}
    </div>
  );
}
