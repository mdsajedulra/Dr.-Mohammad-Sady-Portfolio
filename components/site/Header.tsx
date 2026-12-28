"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANG_INFO, type Lang } from "@/lib/i18n-langs";

export interface NavItem {
  href: string;
  label: string;
}

export default function Header({
  name,
  nav,
  lang,
  langs,
  contactLabel,
  menuLabel,
}: {
  name: string;
  nav: NavItem[];
  lang: Lang;
  /** Languages shown on the switcher, in order. */
  langs: Lang[];
  contactLabel: string;
  menuLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname() || "/";

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const langHref = (to: Lang) => `/api/lang?to=${to}&back=${encodeURIComponent(path)}`;

  return (
    <header
      className={`sticky top-0 z-40 transition-all ${
        scrolled ? "border-b border-line/80 bg-paper/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span lang="zh-Hans" className="seal h-9 w-9 text-lg font-bold">师</span>
          <span className="whitespace-nowrap font-serif text-xl font-semibold tracking-wide">{name}</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="text-[0.9rem] text-ink-2 transition-colors hover:text-cinnabar">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {langs.length > 1 ? (
            <div className="flex overflow-hidden rounded-full border border-line text-xs" role="group" aria-label="Language">
              {langs.map((l) => (
                <a
                  key={l}
                  href={langHref(l)}
                  hrefLang={LANG_INFO[l].htmlLang}
                  lang={LANG_INFO[l].htmlLang}
                  aria-current={lang === l ? "true" : undefined}
                  className={`px-2.5 py-1.5 sm:px-3 ${l === "bn" ? "font-bn" : l === "zh" ? "zh" : ""} ${
                    lang === l ? "bg-ink text-paper" : "text-ink-2 hover:bg-paper-2"
                  }`}
                >
                  {LANG_INFO[l].label}
                </a>
              ))}
            </div>
          ) : null}
          <Link href="/#contact" className="btn btn-primary hidden !py-2 !text-sm md:inline-flex">
            {contactLabel}
          </Link>
          <button
            type="button"
            className="rounded-full border border-line p-2 lg:hidden"
            aria-label={menuLabel}
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
      {open ? (
        <div className="border-t border-line bg-paper/95 backdrop-blur lg:hidden">
          <nav className="mx-auto grid max-w-6xl gap-1 px-5 py-4">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-ink-2 hover:bg-paper-2">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
