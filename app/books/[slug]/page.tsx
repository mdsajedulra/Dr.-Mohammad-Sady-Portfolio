import Link from "next/link";
import { notFound } from "next/navigation";
import Shell from "@/components/site/Shell";
import BookCover from "@/components/site/BookCover";
import { bookSlug, getAllPublic, getSections, getSettings, mediaUrl } from "@/lib/content";
import { getLang, getUi, sectionTitle, tr } from "@/lib/i18n";
import { IconArrow, IconExternal } from "@/components/icons";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const all = await getAllPublic();
  const books = all.books || [];
  const i = books.findIndex((b) => bookSlug(b) === decodeURIComponent(slug));
  return { all, books, i };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { books, i } = await load(slug);
  const b = books[i];
  if (!b) return {};
  const img = mediaUrl(b.data.cover);
  return {
    title: String(b.data.title || ""),
    description: String(b.data.description || b.data.subtitle || ""),
    openGraph: img ? { images: [img] } : undefined,
  };
}

export default async function BookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [{ all, books, i }, settings, sections, lang] = await Promise.all([load(slug), getSettings(), getSections(), getLang()]);
  const b = books[i];
  if (!b) notFound();
  const t = await getUi(lang);
  const present = new Set(Object.keys(all).filter((k) => all[k]?.length));
  const meta = [
    { k: t.isbn, v: b.data.isbn },
    { k: t.published, v: b.data.year },
    { k: t.publisher, v: tr(b.data, "publisher", lang) },
    { k: t.level, v: tr(b.data, "level", lang) },
    { k: t.pages, v: b.data.pages },
  ].filter((m) => m.v);
  const others = books.filter((x) => x.id !== b.id).slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: String(b.data.title || ""),
    isbn: b.data.isbn ? String(b.data.isbn) : undefined,
    datePublished: b.data.year ? String(b.data.year) : undefined,
    author: { "@type": "Person", name: String(settings.name || "") },
    publisher: b.data.publisher ? { "@type": "Organization", name: String(b.data.publisher) } : undefined,
  };

  return (
    <Shell settings={settings} sections={sections} lang={lang} t={t} present={present}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main className="paper-texture">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-14 md:grid-cols-[360px_1fr] md:px-8 md:py-20">
          <div className="mx-auto w-full max-w-[320px]">
            <BookCover data={b.data} index={i} sizes="lg" />
          </div>
          <div>
            <Link href="/books" className="text-sm text-muted hover:text-cinnabar">
              ← {t.allBooks}
            </Link>
            <h1 className="mt-4 font-serif text-5xl font-semibold leading-tight text-ink">{tr(b.data, "title", lang)}</h1>
            {b.data.subtitle ? <p className="mt-2 font-serif text-2xl italic text-ink-2">{tr(b.data, "subtitle", lang)}</p> : null}
            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {meta.map((m) => (
                <div key={m.k} className="rounded-xl border border-line bg-card px-5 py-4">
                  <dt className="text-xs uppercase tracking-[0.2em] text-muted">{m.k}</dt>
                  <dd className="mt-1 font-medium text-ink">{String(m.v)}</dd>
                </div>
              ))}
            </dl>
            {b.data.description ? (
              <p className="mt-8 whitespace-pre-line text-lg leading-relaxed text-ink-2">{tr(b.data, "description", lang)}</p>
            ) : null}
            <div className="mt-8 flex flex-wrap gap-3">
              {b.data.buy_url ? (
                <a href={String(b.data.buy_url)} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  {t.buy} <IconExternal />
                </a>
              ) : null}
              <Link href="/#contact" className="btn btn-ghost">
                {t.getInTouch}
              </Link>
            </div>
          </div>
        </div>
      </main>
      {others.length ? (
        <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-serif text-3xl font-semibold">{t.otherBooks}</h2>
            <Link href="/books" className="inline-flex items-center gap-2 text-sm hover:text-cinnabar">
              {t.allBooks} <IconArrow />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {others.map((o) => (
              <Link key={o.id} href={`/books/${bookSlug(o)}`} className="group">
                <BookCover data={o.data} index={books.indexOf(o)} />
                <p className="mt-3 font-serif text-lg font-semibold leading-snug group-hover:text-cinnabar">{tr(o.data, "title", lang)}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </Shell>
  );
}
