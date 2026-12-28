"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; badge?: number };

export default function Sidebar({ groups }: { groups: { label: string; items: Item[] }[] }) {
  const path = usePathname();
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  }
  return (
    <aside className="border-b border-line bg-card md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:overflow-y-auto md:border-b-0 md:border-r">
      <div className="flex items-center justify-between gap-3 px-5 py-5">
        <Link href="/admin" className="flex items-center gap-3">
          <span lang="zh-Hans" className="seal h-9 w-9 text-lg font-bold">师</span>
          <span className="font-serif text-xl font-semibold">Portfolio admin</span>
        </Link>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:pb-6">
        {groups.map((g) => (
          <div key={g.label} className="flex gap-1 md:mb-5 md:block">
            <div className="hidden px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted md:block">{g.label}</div>
            {g.items.map((it) => {
              const active = it.href === "/admin" ? path === "/admin" : path?.startsWith(it.href);
              return (
                <Link
                  key={it.href}
                  href={it.href}
                  className={`flex shrink-0 items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                    active ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2"
                  }`}
                >
                  {it.label}
                  {it.badge ? <span className="rounded-full bg-cinnabar px-1.5 text-[11px] text-white">{it.badge}</span> : null}
                </Link>
              );
            })}
          </div>
        ))}
        <div className="flex gap-1 md:mt-6 md:block md:border-t md:border-line md:pt-4">
          <a href="/" target="_blank" className="block shrink-0 rounded-lg px-3 py-2 text-sm text-ink-2 hover:bg-paper-2">
            View website ↗
          </a>
          <button type="button" onClick={logout} className="block shrink-0 rounded-lg px-3 py-2 text-left text-sm text-cinnabar hover:bg-red-50">
            Sign out
          </button>
        </div>
      </nav>
    </aside>
  );
}
