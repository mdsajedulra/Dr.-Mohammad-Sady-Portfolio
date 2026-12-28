"use client";

import { useState } from "react";

export default function LoginForm() {
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    const password = String(new FormData(e.currentTarget).get("password") || "");
    const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
    if (r.ok) {
      window.location.href = "/admin";
      return;
    }
    const j = await r.json().catch(() => ({}));
    setErr(j.error || "Sign in failed");
    setBusy(false);
  }
  return (
    <form onSubmit={submit} className="mt-7 grid gap-3">
      <label className="text-sm font-medium" htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required className="admin-input" />
      {err ? <p className="text-sm text-cinnabar">{err}</p> : null}
      <button type="submit" disabled={busy} className="mt-2 rounded-xl bg-ink py-2.5 text-sm font-medium text-paper hover:bg-cinnabar disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
