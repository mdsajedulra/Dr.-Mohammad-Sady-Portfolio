"use client";

import { useState } from "react";
import { Btn, PageHead, api } from "./ui";

type Msg = { id: number; name: string; email: string | null; phone: string | null; subject: string | null; body: string; is_read: number; created_at: string };

export default function MessagesList({ initial }: { initial: Msg[] }) {
  const [list, setList] = useState(initial);
  const [open, setOpen] = useState<number | null>(null);

  async function mark(m: Msg, read: boolean) {
    await api(`/api/admin/messages/${m.id}`, "PATCH", { read });
    setList((l) => l.map((x) => (x.id === m.id ? { ...x, is_read: read ? 1 : 0 } : x)));
  }
  async function remove(m: Msg) {
    if (!confirm("Delete this message?")) return;
    await api(`/api/admin/messages/${m.id}`, "DELETE");
    setList((l) => l.filter((x) => x.id !== m.id));
  }

  return (
    <div>
      <PageHead title="Messages" desc="Messages sent from the contact form on the website." />
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {list.length === 0 ? <div className="p-10 text-center text-sm text-muted">No messages yet.</div> : null}
        {list.map((m) => (
          <div key={m.id} className="border-b border-line last:border-b-0">
            <button
              type="button"
              className="flex w-full items-center gap-4 px-5 py-4 text-left hover:bg-paper-2/40"
              onClick={() => {
                setOpen(open === m.id ? null : m.id);
                if (!m.is_read) mark(m, true);
              }}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${m.is_read ? "bg-transparent" : "bg-cinnabar"}`} />
              <span className={`w-44 shrink-0 truncate ${m.is_read ? "" : "font-semibold"}`}>{m.name}</span>
              <span className="min-w-0 flex-1 truncate text-sm text-ink-2">
                {m.subject ? <b className="font-medium text-ink">{m.subject} · </b> : null}
                {m.body}
              </span>
              <span className="shrink-0 text-xs text-muted">{new Date(m.created_at).toLocaleString()}</span>
            </button>
            {open === m.id ? (
              <div className="bg-paper-2/30 px-5 pb-5 pl-11">
                <div className="mb-3 flex flex-wrap gap-4 text-sm text-ink-2">
                  {m.email ? <a className="text-cinnabar hover:underline" href={`mailto:${m.email}`}>{m.email}</a> : null}
                  {m.phone ? <span>{m.phone}</span> : null}
                </div>
                <p className="whitespace-pre-line text-ink">{m.body}</p>
                <div className="mt-4 flex gap-2">
                  <Btn onClick={() => mark(m, false)}>Mark unread</Btn>
                  <Btn kind="danger" onClick={() => remove(m)}>
                    Delete
                  </Btn>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
