import Link from "next/link";
import { db } from "@/lib/db";
import { getSettings } from "@/lib/content";
import { COLLECTIONS } from "@/lib/schema";

export const dynamic = "force-dynamic";

export default async function Dashboard() {
  const p = await db();
  const [rows] = await p.query("SELECT collection, COUNT(*) AS n, SUM(visible) AS v FROM entries GROUP BY collection");
  const counts = Object.fromEntries((rows as { collection: string; n: number; v: number }[]).map((r) => [r.collection, { n: Number(r.n), v: Number(r.v) }]));
  const [m] = await p.query("SELECT COUNT(*) AS n, SUM(is_read = 0) AS u FROM messages");
  const msg = (m as { n: number; u: number }[])[0];
  const s = await getSettings();
  const todo = [
    { done: !!s.photo, label: "Upload a portrait photo", href: "/admin/settings" },
    { done: !!(s.email || s.whatsapp), label: "Add the public email and WhatsApp number", href: "/admin/settings" },
    { done: (counts.books?.n || 0) > 0, label: "Add publications (or bulk import them)", href: "/admin/import?collection=books" },
    { done: !!(s.facebook || s.youtube || s.linkedin), label: "Add social links", href: "/admin/settings" },
    { done: (counts.gallery?.n || 0) > 0, label: "Add a few gallery photos", href: "/admin/c/gallery" },
  ];
  return (
    <div>
      <h1 className="font-serif text-4xl font-semibold">Welcome back</h1>
      <p className="mt-1 text-sm text-muted">Everything on the website can be changed from here.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link href="/admin/messages" className="rounded-2xl border border-line bg-white p-5 hover:border-ink">
          <div className="text-sm text-muted">Messages</div>
          <div className="mt-1 font-serif text-4xl font-semibold">{Number(msg.n)}</div>
          <div className="text-sm text-cinnabar">{Number(msg.u || 0)} unread</div>
        </Link>
        <Link href="/admin/c/books" className="rounded-2xl border border-line bg-white p-5 hover:border-ink">
          <div className="text-sm text-muted">Publications</div>
          <div className="mt-1 font-serif text-4xl font-semibold">{counts.books?.n || 0}</div>
          <div className="text-sm text-muted">{counts.books?.v || 0} visible</div>
        </Link>
        <a href="/" target="_blank" className="rounded-2xl border border-line bg-ink p-5 text-paper hover:bg-cinnabar">
          <div className="text-sm opacity-70">Website</div>
          <div className="mt-1 font-serif text-2xl font-semibold">View the live site ↗</div>
        </a>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold">Still to do</h2>
          <ul className="mt-4 grid gap-2">
            {todo.map((t) => (
              <li key={t.label}>
                <Link href={t.href} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-paper-2">
                  <span className={`grid h-5 w-5 place-items-center rounded-full border text-[11px] ${t.done ? "border-jade bg-jade text-white" : "border-line"}`}>
                    {t.done ? "✓" : ""}
                  </span>
                  <span className={t.done ? "text-muted line-through" : ""}>{t.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <section className="rounded-2xl border border-line bg-white p-6">
          <h2 className="font-serif text-2xl font-semibold">Content</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {COLLECTIONS.map((c) => (
              <Link key={c.key} href={`/admin/c/${c.key}`} className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-sm hover:border-ink">
                {c.label}
                <span className="text-muted">{counts[c.key]?.n || 0}</span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
