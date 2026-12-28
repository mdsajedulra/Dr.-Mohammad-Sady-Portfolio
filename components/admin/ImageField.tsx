"use client";

import { useRef, useState } from "react";

/** Shrinks large photos in the browser before upload, so pages stay fast. */
async function shrink(file: File, max = 1600): Promise<{ blob: Blob; width: number; height: number; name: string }> {
  if (file.type === "image/gif") return { blob: file, width: 0, height: 0, name: file.name };
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0, w, h);
    const png = file.type === "image/png" && file.size < 400_000;
    const blob = await new Promise<Blob>((res) => canvas.toBlob((b) => res(b!), png ? "image/png" : "image/jpeg", 0.86));
    return { blob, width: w, height: h, name: file.name.replace(/\.\w+$/, png ? ".png" : ".jpg") };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function ImageField({ value, onChange }: { value: unknown; onChange: (v: number | "") => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const id = Number(value) > 0 ? Number(value) : 0;

  async function pick(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      const s = await shrink(f);
      const fd = new FormData();
      fd.append("file", s.blob, s.name);
      fd.append("width", String(s.width));
      fd.append("height", String(s.height));
      const r = await fetch("/api/admin/media", { method: "POST", body: fd });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Upload failed");
      onChange(j.id);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-[#d6cbb8] bg-[#faf6ef]">
        {id ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/media/${id}`} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="text-xs text-[#9a8f80]">No image</span>
        )}
      </div>
      <div className="grid gap-2">
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
        <div className="flex gap-2">
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className="rounded-lg border border-[#d6cbb8] bg-white px-3 py-1.5 text-sm hover:border-ink">
            {busy ? "Uploading…" : id ? "Replace" : "Upload image"}
          </button>
          {id ? (
            <button type="button" onClick={() => onChange("")} className="rounded-lg px-3 py-1.5 text-sm text-cinnabar hover:bg-red-50">
              Remove
            </button>
          ) : null}
        </div>
        {err ? <p className="text-xs text-cinnabar">{err}</p> : <p className="text-xs text-muted">JPG, PNG or WebP. Large photos are resized automatically.</p>}
      </div>
    </div>
  );
}
