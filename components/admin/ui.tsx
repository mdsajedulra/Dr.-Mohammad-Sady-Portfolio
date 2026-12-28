"use client";

import { useEffect } from "react";

export function PageHead({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-serif text-4xl font-semibold text-ink">{title}</h1>
        {desc ? <p className="mt-1 max-w-2xl text-sm text-muted">{desc}</p> : null}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function Btn({
  children,
  onClick,
  kind = "default",
  type = "button",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: "default" | "primary" | "danger" | "ghost";
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  const k = {
    default: "border border-[#d6cbb8] bg-white hover:border-ink",
    primary: "bg-ink text-paper hover:bg-cinnabar",
    danger: "text-cinnabar hover:bg-red-50",
    ghost: "text-ink-2 hover:bg-paper-2",
  }[kind];
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:opacity-50 ${k}`}>
      {children}
    </button>
  );
}

export function Toast({ msg, kind = "ok", onDone }: { msg: string; kind?: "ok" | "err"; onDone: () => void }) {
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [msg, onDone]);
  if (!msg) return null;
  return (
    <div className={`fixed bottom-6 right-6 z-50 rounded-xl px-4 py-3 text-sm shadow-lg ${kind === "ok" ? "bg-ink text-paper" : "bg-cinnabar text-white"}`}>
      {msg}
    </div>
  );
}

export async function api<T = Record<string, unknown>>(url: string, method: string, body?: unknown): Promise<T> {
  const r = await fetch(url, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) {
    window.location.href = "/admin/login";
  }
  if (!r.ok) throw new Error((j as { error?: string }).error || `Request failed (${r.status})`);
  return j as T;
}
