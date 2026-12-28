"use client";

import { useState } from "react";

type Labels = {
  yourName: string;
  yourEmail: string;
  yourPhone: string;
  subject: string;
  message: string;
  send: string;
  sending: string;
  sent: string;
  failed: string;
};

export default function ContactForm({ t }: { t: Labels }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    setState("sending");
    try {
      const r = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) throw new Error();
      form.reset();
      setState("sent");
    } catch {
      setState("error");
    }
  }

  const input =
    "w-full rounded-xl border border-line bg-paper/60 px-4 py-3 text-[0.95rem] outline-none transition focus:border-ink focus:bg-white";

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" required maxLength={150} placeholder={t.yourName} className={input} />
        <input name="email" type="email" maxLength={190} placeholder={t.yourEmail} className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="phone" maxLength={60} placeholder={t.yourPhone} className={input} />
        <input name="subject" maxLength={200} placeholder={t.subject} className={input} />
      </div>
      <textarea name="body" required rows={5} maxLength={5000} placeholder={t.message} className={input} />
      {/* honeypot */}
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={state === "sending"} className="btn btn-primary disabled:opacity-60">
          {state === "sending" ? t.sending : t.send}
        </button>
        {state === "sent" ? <p className="text-sm text-jade">{t.sent}</p> : null}
        {state === "error" ? <p className="text-sm text-cinnabar">{t.failed}</p> : null}
      </div>
    </form>
  );
}
