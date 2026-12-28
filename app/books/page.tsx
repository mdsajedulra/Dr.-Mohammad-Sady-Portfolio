import Link from "next/link";
import Shell from "@/components/site/Shell";
import SectionTitle from "@/components/site/SectionTitle";
import BookCover from "@/components/site/BookCover";
import { bookSlug, getAllPublic, getSections, getSettings } from "@/lib/content";
import { getLang, getUi, sectionTitle, tr } from "@/lib/i18n";
import { IconArrow } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const sections = await getSections();
  return { title: sections.find((s) => s.key === "books")?.title || "Publications" };
}

export default async function BooksPage() {
  const [settings, sections, all, lang] = await Promise.all([getSettings(), getSections(), getAllPublic(), getLang()]);
  const t = await getUi(lang);
  const sec = sections.find((s) => s.key === "books");
  const books = all.books || [];
  const present = new Set(Object.keys(all).filter((k) => all[k]?.length));
  return (
    <Shell settings={settings} sections={sections} lang={lang} t={t} present={present}>
      <main className="mx-auto max-w-6xl px-5 py-16 md:px-8 md:py-24">
        <SectionTitle title={sectionTitle(sec, lang, "Publications")} zh={lang === "zh" ? "" : sec?.title_zh} />
        <div className="grid gap-6">
          {books.map((b, i) => (
            <Link key={b.id} href={`/books/${bookSlug(b)}`} className="card card-hover group grid items-center gap-6 p-5 sm:grid-cols-[120px_1fr_auto] md:p-6">
              <div className="w-[110px]">
                <BookCover data={b.data} index={i} />
              </div>
              <div>
                <div className="text-xs uppercase tracking-[0.2em] text-muted">
                  {[b.data.year, tr(b.data, "level", lang)].filter(Boolean).join(" · ")}
                </div>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-ink group-hover:text-cinnabar">{tr(b.data, "title", lang)}</h2>
                {b.data.subtitle ? <p className="mt-1 text-ink-2">{tr(b.data, "subtitle", lang)}</p> : null}
                <p className="mt-2 font-mono text-xs text-muted">
                  {b.data.isbn ? `${t.isbn} ${String(b.data.isbn)}` : ""}
                  {b.data.publisher ? ` · ${tr(b.data, "publisher", lang)}` : ""}
                </p>
              </div>
              <span className="hidden items-center gap-2 text-sm text-ink-2 group-hover:text-cinnabar sm:inline-flex">
                {t.details} <IconArrow />
              </span>
            </Link>
          ))}
        </div>
      </main>
    </Shell>
  );
}
