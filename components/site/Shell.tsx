import Header from "./Header";
import { Lang, tr, ui } from "@/lib/i18n";
import { SectionConfig } from "@/lib/schema";
import { Data } from "@/lib/content";
import { IconFacebook, IconLinkedIn, IconYouTube, IconGlobe } from "@/components/icons";

const NAV_KEYS = ["about", "education", "experience", "books", "interpreting", "awards"];

export default function Shell({
  settings,
  sections,
  lang,
  present,
  children,
}: {
  settings: Data;
  sections: SectionConfig[];
  lang: Lang;
  present: Set<string>;
  children: React.ReactNode;
}) {
  const t = ui(lang);
  const nav = sections
    .filter((s) => s.enabled && NAV_KEYS.includes(s.key) && (s.key === "about" || present.has(s.key)))
    .map((s) => ({ href: `/#${s.key}`, label: lang === "bn" ? s.title_bn || s.title : s.title }));

  const socials = [
    { url: settings.facebook, icon: IconFacebook, label: "Facebook" },
    { url: settings.youtube, icon: IconYouTube, label: "YouTube" },
    { url: settings.linkedin, icon: IconLinkedIn, label: "LinkedIn" },
    { url: settings.website, icon: IconGlobe, label: "Website" },
  ].filter((s) => typeof s.url === "string" && s.url);

  return (
    <div className="min-h-screen">
      <Header
        name={tr(settings, "short_name", lang) || tr(settings, "name", lang)}
        nav={nav}
        lang={lang}
        contactLabel={t.contact}
        menuLabel={t.menu}
      />
      {children}
      <footer className="relative mt-10 overflow-hidden border-t border-line bg-paper-2/70">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 md:grid-cols-[1fr_auto] md:px-8">
          <div>
            <p lang="zh-Hans" className="zh text-2xl tracking-[0.25em] text-ink">学而时习之，不亦说乎</p>
            <p className="mt-2 font-serif text-lg italic text-muted">
              {lang === "bn"
                ? "শেখো আর নিয়মিত চর্চা করো, এতে কি আনন্দ নেই? (কনফুসিয়াস)"
                : "To learn and practise it in due time, is that not a joy? (Confucius)"}
            </p>
          </div>
          <div className="flex items-end gap-3">
            {socials.map((s) => (
              <a
                key={s.label}
                href={String(s.url)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="rounded-full border border-line bg-card p-2.5 text-ink-2 transition hover:border-ink hover:text-cinnabar"
              >
                <s.icon />
              </a>
            ))}
          </div>
        </div>
        <div className="hairline" />
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-sm text-muted md:px-8">
          <span>
            © {new Date().getFullYear()} {tr(settings, "name", lang)}. {t.rights}
          </span>
          <span lang="zh-Hans" className="seal h-7 w-7 text-sm">师</span>
        </div>
      </footer>
    </div>
  );
}
