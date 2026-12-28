"use client";

import { useCallback, useState } from "react";
import FieldInput from "./FieldInput";
import { Btn, PageHead, Toast, api } from "./ui";
import { SETTING_FIELDS, SETTING_GROUPS } from "@/lib/schema";

type Data = Record<string, unknown>;

export default function SettingsForm({ initial }: { initial: Data }) {
  const [data, setData] = useState<Data>(initial);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<{ msg: string; kind: "ok" | "err" }>({ msg: "", kind: "ok" });
  const clear = useCallback(() => setToast({ msg: "", kind: "ok" }), []);

  async function save() {
    setSaving(true);
    try {
      await api("/api/admin/settings", "PUT", { data });
      setDirty(false);
      setToast({ msg: "Settings saved", kind: "ok" });
    } catch (e) {
      setToast({ msg: (e as Error).message, kind: "err" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHead title="Profile & settings" desc="Name, photo, introduction, contact details and search settings. Bangla and Chinese boxes are optional; the site shows English when one is empty.">
        <Btn kind="primary" onClick={save} disabled={saving || !dirty}>
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Btn>
      </PageHead>
      <div className="grid gap-6">
        {SETTING_GROUPS.map((g) => (
          <section key={g.key} className="rounded-2xl border border-line bg-white p-6 md:p-8">
            <h2 className="mb-5 font-serif text-2xl font-semibold">{g.label}</h2>
            {g.key === "contact" ? (
              <p className="-mt-3 mb-5 rounded-lg bg-[#fbf3e6] px-3 py-2 text-sm text-ink-2">
                Everything in this group is shown on the public website. Add only what Dr. Sady is happy to share.
              </p>
            ) : null}
            <div className="grid gap-5 md:grid-cols-2">
              {SETTING_FIELDS.filter((f) => f.group === g.key).map((f) => (
                <FieldInput
                  key={f.name}
                  f={f}
                  data={data}
                  onChange={(k, v) => {
                    setData((d) => ({ ...d, [k]: v }));
                    setDirty(true);
                  }}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="sticky bottom-0 mt-6 flex justify-end border-t border-line bg-paper/90 py-4 backdrop-blur">
        <Btn kind="primary" onClick={save} disabled={saving || !dirty}>
          {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
        </Btn>
      </div>
      <Toast msg={toast.msg} kind={toast.kind} onDone={clear} />
    </div>
  );
}
