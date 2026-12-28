import Link from "next/link";
import Shell from "@/components/site/Shell";
import SectionTitle from "@/components/site/SectionTitle";
import BookCover from "@/components/site/BookCover";
import ContactForm from "@/components/site/ContactForm";
import Mixed from "@/components/site/Mixed";
import { bookSlug, Data, Entry, getAllPublic, getSections, getSettings, mediaUrl } from "@/lib/content";
import { getLang, getUi, Lang, sectionTitle, tr, UIText } from "@/lib/i18n";
import {
  IconArrow,
  IconAward,
  IconCap,
  IconExternal,
  IconMail,
  IconMic,
  IconPhone,
  IconPin,
  IconUsers,
  IconWhatsApp,
} from "@/components/icons";

export const dynamic = "force-dynamic";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "";

export default async function Home() {
  const [settings, sections, all, lang] = await Promise.all([getSettings(), getSections(), getAllPublic(), getLang()]);
  const t = await getUi(lang);
  const present = new Set(Object.keys(all).filter((k) => all[k]?.length));
  const s = settings;

  const visible = sections.filter(
    (sec) => sec.enabled && (["about", "contact"].includes(sec.key) || present.has(sec.key))
  );

  let n = 0;
  const blocks = visible.map((sec) => {
    n += 1;
    const title = sectionTitle(sec, lang);
    // The small Chinese label above each heading would only repeat the heading in Chinese.
    const props = { title, zh: lang === "zh" ? "" : sec.title_zh, index: n, lang, s, items: all[sec.key] || [], t };
    switch (sec.key) {
      case "about":
        return <About key={sec.key} {...props} />;
      case "education":
        return <Education key={sec.key} {...props} />;
      case "experience":
        return <Experience key={sec.key} {...props} />;
      case "books":
        return <Books key={sec.key} {...props} />;
      case "translations":
        return <Translations key={sec.key} {...props} />;
      case "interpreting":
        return <Interpreting key={sec.key} {...props} />;
      case "trainings":
        return <Trainings key={sec.key} {...props} />;
      case "languages":
        return <Languages key={sec.key} {...props} />;
      case "awards":
        return <Awards key={sec.key} {...props} />;
      case "organizations":
        return <Organizations key={sec.key} {...props} />;
      case "gallery":
        return <Gallery key={sec.key} {...props} />;
      case "contact":
        return <Contact key={sec.key} {...props} />;
      default:
        return null;
    }
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: String(s.name || ""),
    jobTitle: String(s.headline || ""),
    description: String(s.summary || ""),
    url: SITE || undefined,
    image: mediaUrl(s.photo) ? `${SITE}${mediaUrl(s.photo)}` : undefined,
    knowsLanguage: (all.languages || []).map((l) => String(l.data.name || "")),
    alumniOf: (all.education || []).slice(0, 1).map((e) => ({ "@type": "CollegeOrUniversity", name: String(e.data.institution || "") })),
    sameAs: [s.facebook, s.youtube, s.linkedin, s.website].filter(Boolean),
  };

  return (
    <Shell settings={s} sections={sections} lang={lang} t={t} present={present}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero s={s} lang={lang} stats={all.stats || []} t={t} hasBooks={present.has("books")} />
      <main>{blocks}</main>
    </Shell>
  );
}

/* ------------------------------------------------------------------ */

type SectionProps = {
  title: string;
  zh: string;
  index: number;
  lang: Lang;
  s: Data;
  items: Entry[];
  t: UIText;
};

function Wrap({
  id,
  children,
  tint = false,
  mark,
}: {
  id: string;
  children: React.ReactNode;
  tint?: boolean;
  mark?: string;
}) {
  return (
    <section id={id} className={`relative overflow-hidden py-20 md:py-28 ${tint ? "bg-paper-2/60" : ""}`}>
      {mark ? (
        <span lang="zh-Hans" className="watermark -right-6 top-6 text-[16rem] md:text-[22rem]" aria-hidden="true">
          {mark}
        </span>
      ) : null}
      <div className="relative mx-auto max-w-6xl px-5 md:px-8">{children}</div>
    </section>
  );
}

function Hero({
  s,
  lang,
  stats,
  t,
  hasBooks,
}: {
  s: Data;
  lang: Lang;
  stats: Entry[];
  t: UIText;
  hasBooks: boolean;
}) {
  const photo = mediaUrl(s.photo);
  const name = tr(s, "name", lang);
  const initials = String(s.name || "")
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
  return (
    <section className="paper-texture relative -mt-[72px] overflow-hidden pt-[72px]">
      <span lang="zh-Hans" className="watermark -left-10 top-24 hidden text-[28rem] md:block" aria-hidden="true">
        师
      </span>
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-10 md:grid-cols-[1.15fr_0.85fr] md:px-8 md:pb-24 md:pt-16">
        <div>
          {s.eyebrow ? (
            <div className="flex items-center gap-3 text-sm tracking-wide text-cinnabar">
              <span className="h-px w-10 bg-cinnabar/70" />
              <span>
                <Mixed text={tr(s, "eyebrow", lang)} />
              </span>
            </div>
          ) : null}
          <h1 className="mt-6 font-serif text-[3.2rem] font-semibold leading-[0.98] tracking-tight text-ink sm:text-6xl md:text-7xl">
            {name}
          </h1>
          {lang === "zh" ? (
            s.name_zh && s.name ? <p className="mt-3 font-serif text-2xl text-gold">{String(s.name)}</p> : null
          ) : s.name_zh ? (
            <p lang="zh-Hans" className="zh mt-3 text-2xl tracking-[0.3em] text-gold">{String(s.name_zh)}</p>
          ) : null}
          {s.headline ? <p className="mt-5 font-serif text-2xl italic text-ink-2">{tr(s, "headline", lang)}</p> : null}
          {s.intro ? <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ink-2">{tr(s, "intro", lang)}</p> : null}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {hasBooks ? (
              <Link href="/#books" className="btn btn-primary">
                {t.viewBooks} <IconArrow />
              </Link>
            ) : null}
            <Link href="/#contact" className="btn btn-ghost">
              {t.getInTouch}
            </Link>
            {s.cv_url ? (
              <a href={String(s.cv_url)} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                {t.downloadCv}
              </a>
            ) : null}
          </div>
          {s.location ? (
            <p className="mt-8 flex items-center gap-2 text-sm text-muted">
              <IconPin className="h-4 w-4" /> {tr(s, "location", lang)}
            </p>
          ) : null}
        </div>

        <div className="relative mx-auto w-full max-w-[380px]">
          <div className="absolute -inset-4 rounded-t-[200px] rounded-b-[28px] border border-gold/40" aria-hidden="true" />
          <div className="relative aspect-[4/5] overflow-hidden rounded-t-[190px] rounded-b-[22px] bg-paper-2 shadow-[0_40px_80px_-40px_rgba(31,27,23,0.55)]">
            {photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo} alt={name} className="h-full w-full object-cover object-[50%_15%]" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#efe5d4] to-[#e4d6bf]">
                <span lang="zh-Hans" className="zh text-[9rem] leading-none text-gold/50">师</span>
                <span className="mt-2 font-serif text-3xl tracking-[0.3em] text-ink-2/70">{initials}</span>
              </div>
            )}
          </div>
          <span lang="zh-Hans" className="seal absolute -bottom-5 -left-5 h-16 w-16 rotate-[-6deg] text-2xl font-bold">师</span>
          {s.quote_zh ? (
            <div lang="zh-Hans" className="vertical-zh zh absolute -right-14 top-10 hidden text-lg text-ink-2/80 xl:block" aria-hidden="true">
              {String(s.quote_zh).replace(/[。，,.]/g, " ")}
            </div>
          ) : null}
        </div>
      </div>

      {stats.length ? (
        <div className="relative mx-auto max-w-6xl px-5 pb-16 md:px-8">
          <div className="card grid grid-cols-2 divide-line md:grid-cols-4 md:divide-x">
            {stats.map((st) => (
              <div key={st.id} className="px-6 py-6 text-center md:py-8">
                <div className="lining font-serif text-4xl font-semibold text-cinnabar md:text-5xl">{String(st.data.value || "")}</div>
                <div className="mt-1 text-sm text-muted">{tr(st.data, "label", lang)}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {s.quote_zh ? (
        <div className="border-y border-line bg-card/70">
          <div className="mx-auto flex max-w-4xl flex-col items-center px-5 py-14 text-center">
            <p lang="zh-Hans" className="zh text-3xl tracking-[0.18em] text-ink md:text-4xl">{String(s.quote_zh)}</p>
            {s.quote_pinyin ? <p className="mt-4 font-serif text-lg italic text-gold">{String(s.quote_pinyin)}</p> : null}
            {s.quote && lang !== "zh" ? <p className="mt-3 max-w-2xl text-ink-2">{tr(s, "quote", lang)}</p> : null}
            {s.quote_source ? <p className="mt-2 text-xs uppercase tracking-[0.25em] text-muted">{tr(s, "quote_source", lang)}</p> : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function About({ title, zh, index, lang, s }: SectionProps) {
  return (
    <Wrap id="about" mark="学">
      <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
        <SectionTitle title={title} zh={zh} index={index} />
        <div className="prose-p text-lg leading-relaxed text-ink-2">
          {s.summary ? <p className="font-serif text-2xl leading-snug text-ink md:text-[1.7rem]">{tr(s, "summary", lang)}</p> : null}
          {s.about_more ? <p>{tr(s, "about_more", lang)}</p> : null}
        </div>
      </div>
    </Wrap>
  );
}

function Education({ title, zh, index, lang, items, t }: SectionProps) {
  return (
    <Wrap id="education" tint mark="教">
      <SectionTitle title={title} zh={zh} index={index} />
      <ol className="relative ml-3 border-l border-line md:ml-0 md:border-l-0">
        {items.map((e, i) => (
          <li key={e.id} className="relative grid gap-3 pb-8 pl-8 md:grid-cols-[180px_1fr] md:gap-10 md:pl-0">
            <span className="absolute -left-[7px] top-2 h-3.5 w-3.5 rounded-full border-2 border-paper bg-cinnabar md:hidden" />
            <div className="font-serif text-lg italic text-gold md:pt-5 md:text-right">{String(e.data.period || "")}</div>
            <div className={`card card-hover p-6 ${i === 0 ? "md:p-8" : ""}`}>
              <div className="flex items-start gap-4">
                <span className="mt-1 hidden rounded-full bg-paper-2 p-2.5 text-cinnabar sm:block">
                  <IconCap />
                </span>
                <div>
                  <h3 className={`font-serif font-semibold text-ink ${i === 0 ? "text-[1.7rem]" : "text-2xl"}`}>
                    {tr(e.data, "degree", lang)}
                  </h3>
                  {e.data.field ? <p className="mt-1 text-cinnabar">{tr(e.data, "field", lang)}</p> : null}
                  <p className="mt-1 text-ink-2">
                    {[tr(e.data, "institution", lang), tr(e.data, "location", lang)].filter(Boolean).join(", ")}
                  </p>
                  {e.data.detail ? (
                    <p className="mt-3 border-l-2 border-gold/60 pl-3 text-[0.95rem] italic text-muted">
                      {tr(e.data, "detail", lang)}
                    </p>
                  ) : null}
                  {e.data.result ? <p className="mt-2 text-sm text-muted">{String(e.data.result)}</p> : null}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ol>
      <span className="sr-only">{t.thesis}</span>
    </Wrap>
  );
}

function Experience({ title, zh, index, lang, items, t }: SectionProps) {
  const groups = [
    { key: "Academic", label: t.academic, list: items.filter((e) => (e.data.category || "Academic") === "Academic") },
    { key: "Professional", label: t.professional, list: items.filter((e) => e.data.category === "Professional") },
  ].filter((g) => g.list.length);
  return (
    <Wrap id="experience" mark="经">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="grid gap-14">
        {groups.map((g) => (
          <div key={g.key}>
            <h3 className="mb-5 flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted">
              {g.label}
              <span className="hairline flex-1" />
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {g.list.map((e) => (
                <article key={e.id} className="card card-hover p-5 md:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="font-serif text-[1.4rem] font-semibold leading-tight text-ink">{tr(e.data, "role", lang)}</h4>
                      <p className="mt-1 text-ink-2">
                        {e.data.link ? (
                          <a href={String(e.data.link)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-cinnabar">
                            {tr(e.data, "organization", lang)} <IconExternal className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          tr(e.data, "organization", lang)
                        )}
                      </p>
                    </div>
                    {e.data.current ? (
                      <span className="rounded-full bg-jade/10 px-3 py-1 text-xs font-medium text-jade">{t.present}</span>
                    ) : null}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
                    {e.data.period ? <span>{String(e.data.period)}</span> : null}
                    {e.data.location ? (
                      <span className="inline-flex items-center gap-1">
                        <IconPin className="h-3.5 w-3.5" />
                        {tr(e.data, "location", lang)}
                      </span>
                    ) : null}
                  </div>
                  {e.data.description ? <p className="mt-3 text-[0.95rem] text-ink-2">{tr(e.data, "description", lang)}</p> : null}
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Wrap>
  );
}

function Books({ title, zh, index, lang, items, t }: SectionProps) {
  const featured = items.filter((b) => b.data.featured !== false);
  const list = (featured.length ? featured : items).slice(0, 6);
  return (
    <Wrap id="books" tint mark="书">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionTitle title={title} zh={zh} index={index} />
        {items.length > list.length || items.length > 3 ? (
          <Link href="/books" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-ink hover:text-cinnabar md:mb-14">
            {t.allBooks} <IconArrow />
          </Link>
        ) : null}
      </div>
      <div className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((b, i) => (
          <Link key={b.id} href={`/books/${bookSlug(b)}`} className="group block">
            <div className="rounded-2xl bg-card p-6 pb-0 ring-1 ring-line transition group-hover:ring-gold/60">
              <div className="mx-auto w-[68%] translate-y-0 transition duration-300 group-hover:-translate-y-2">
                <BookCover data={b.data} index={i} />
              </div>
              <div className="h-6" />
            </div>
            <div className="mt-5">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted">
                {b.data.year ? <span>{String(b.data.year)}</span> : null}
                {b.data.level ? (
                  <>
                    <span className="h-1 w-1 rounded-full bg-gold" />
                    <span>{tr(b.data, "level", lang)}</span>
                  </>
                ) : null}
              </div>
              <h3 className="mt-2 font-serif text-2xl font-semibold leading-snug text-ink group-hover:text-cinnabar">
                {tr(b.data, "title", lang)}
              </h3>
              {b.data.subtitle ? <p className="mt-1 text-ink-2">{tr(b.data, "subtitle", lang)}</p> : null}
              {b.data.isbn ? (
                <p className="mt-2 font-mono text-xs text-muted">
                  {t.isbn} {String(b.data.isbn)}
                </p>
              ) : null}
            </div>
          </Link>
        ))}
      </div>
    </Wrap>
  );
}

function Translations({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="translations" mark="译">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((e) => (
          <article key={e.id} className="card card-hover relative overflow-hidden p-6 md:p-7">
            <div className="flex items-center justify-between gap-3">
              {e.data.type ? (
                <span className="rounded-full border border-gold/50 px-3 py-0.5 text-xs uppercase tracking-[0.18em] text-gold">
                  {tr(e.data, "type", lang)}
                </span>
              ) : (
                <span />
              )}
              {e.data.year ? <span className="font-serif text-xl italic text-muted">{String(e.data.year)}</span> : null}
            </div>
            <h3 className="mt-4 font-serif text-[1.65rem] font-semibold text-ink">{tr(e.data, "title", lang)}</h3>
            {e.data.client ? <p className="mt-1 text-ink-2">{tr(e.data, "client", lang)}</p> : null}
            {e.data.description ? <p className="mt-3 text-sm text-muted">{tr(e.data, "description", lang)}</p> : null}
          </article>
        ))}
      </div>
    </Wrap>
  );
}

function Interpreting({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="interpreting" tint mark="言">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="card divide-y divide-line">
        {items.map((e) => (
          <article key={e.id} className="grid gap-2 p-6 md:grid-cols-[200px_1fr] md:gap-8 md:p-8">
            <div>
              <div className="font-serif text-lg italic text-gold">{String(e.data.date || "")}</div>
              {e.data.location ? (
                <div className="mt-1 inline-flex items-center gap-1 text-sm text-muted">
                  <IconPin className="h-3.5 w-3.5" />
                  {tr(e.data, "location", lang)}
                </div>
              ) : null}
            </div>
            <div>
              <h3 className="font-serif text-2xl font-semibold text-ink">{tr(e.data, "organization", lang)}</h3>
              {e.data.role ? (
                <p className="mt-1 inline-flex items-center gap-2 text-cinnabar">
                  <IconMic className="h-4 w-4" />
                  {tr(e.data, "role", lang)}
                </p>
              ) : null}
              {e.data.description ? <p className="mt-2 text-ink-2">{tr(e.data, "description", lang)}</p> : null}
            </div>
          </article>
        ))}
      </div>
    </Wrap>
  );
}

function Trainings({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="trainings" mark="训">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="grid gap-5 md:grid-cols-2">
        {items.map((e) => (
          <article key={e.id} className="card card-hover flex gap-5 p-6">
            <div lang="zh-Hans" className="seal h-12 w-12 shrink-0 text-lg">训</div>
            <div>
              <div className="text-sm text-gold">{String(e.data.date || "")}</div>
              <h3 className="mt-1 font-serif text-xl font-semibold leading-snug text-ink">{tr(e.data, "title", lang)}</h3>
              <p className="mt-1 text-[0.95rem] text-ink-2">{tr(e.data, "organization", lang)}</p>
              {e.data.location ? (
                <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted">
                  <IconPin className="h-3.5 w-3.5" />
                  {tr(e.data, "location", lang)}
                </p>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </Wrap>
  );
}

function Languages({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="languages" tint>
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((e) => {
          const st = Math.max(0, Math.min(5, Number(e.data.strength || 0)));
          return (
            <div key={e.id} className="card p-6 text-center">
              <div className="font-serif text-3xl text-ink">
                <Mixed text={String(e.data.native_name || "") || tr(e.data, "name", lang)} />
              </div>
              <div className="mt-1 text-sm uppercase tracking-[0.2em] text-muted">{tr(e.data, "name", lang)}</div>
              {st ? (
                <div className="mt-4 flex justify-center gap-1.5" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <span key={i} className={`h-2 w-2 rounded-full ${i < st ? "bg-cinnabar" : "bg-line"}`} />
                  ))}
                </div>
              ) : null}
              <div className="mt-3 text-ink-2">{tr(e.data, "level", lang)}</div>
            </div>
          );
        })}
      </div>
    </Wrap>
  );
}

function Awards({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="awards" mark="荣">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((e) => (
          <article key={e.id} className="card card-hover relative p-6">
            <span className="text-gold">
              <IconAward className="h-7 w-7" />
            </span>
            <div className="mt-4 font-serif text-3xl italic text-cinnabar">{String(e.data.year || "")}</div>
            <h3 className="mt-2 font-serif text-xl font-semibold leading-snug text-ink">{tr(e.data, "title", lang)}</h3>
            <p className="mt-1 text-sm text-muted">{tr(e.data, "organization", lang)}</p>
          </article>
        ))}
      </div>
    </Wrap>
  );
}

function Organizations({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="organizations" tint>
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="card divide-y divide-line">
        {items.map((e) => (
          <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 md:px-8">
            <div className="flex items-center gap-4">
              <span className="rounded-full bg-paper-2 p-2.5 text-cinnabar">
                <IconUsers />
              </span>
              <div>
                <h3 className="font-serif text-xl font-semibold text-ink">{tr(e.data, "position", lang)}</h3>
                <p className="text-ink-2">{tr(e.data, "organization", lang)}</p>
              </div>
            </div>
            <span className="font-serif text-lg italic text-gold">{String(e.data.period || "")}</span>
          </div>
        ))}
      </div>
    </Wrap>
  );
}

function Gallery({ title, zh, index, lang, items }: SectionProps) {
  return (
    <Wrap id="gallery">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
        {items.map((e) => (
          <figure key={e.id} className="mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-line bg-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(e.data.image)} alt={tr(e.data, "caption", lang)} loading="lazy" className="w-full" />
            {e.data.caption ? <figcaption className="px-4 py-3 text-sm text-ink-2">{tr(e.data, "caption", lang)}</figcaption> : null}
          </figure>
        ))}
      </div>
    </Wrap>
  );
}

function Contact({ title, zh, index, lang, s, t }: SectionProps) {
  const wa = String(s.whatsapp || "").replace(/[^\d]/g, "");
  const rows = [
    s.email ? { icon: IconMail, label: t.email, value: String(s.email), href: `mailto:${s.email}` } : null,
    wa ? { icon: IconWhatsApp, label: t.whatsapp, value: String(s.whatsapp), href: `https://wa.me/${wa}` } : null,
    s.phone ? { icon: IconPhone, label: t.phone, value: String(s.phone), href: `tel:${String(s.phone).replace(/\s/g, "")}` } : null,
    s.office ? { icon: IconPin, label: t.office, value: tr(s, "office", lang), href: "" } : null,
  ].filter(Boolean) as { icon: typeof IconMail; label: string; value: string; href: string }[];
  const formOn = s.form_enabled !== false;

  return (
    <Wrap id="contact" mark="信">
      <SectionTitle title={title} zh={zh} index={index} />
      <div className={`grid gap-8 ${formOn ? "lg:grid-cols-[0.85fr_1.15fr]" : ""}`}>
        <div className="card relative overflow-hidden border-gold/30 p-8 md:p-10" style={{ background: "linear-gradient(160deg, #f6ede0, #efe3cf)" }}>
          <span lang="zh-Hans" className="watermark -bottom-10 -right-6 text-[14rem]" style={{ color: "rgba(168,50,45,0.07)" }} aria-hidden="true">
            联
          </span>
          {s.contact_note ? <p className="relative font-serif text-2xl leading-snug text-ink">{tr(s, "contact_note", lang)}</p> : null}
          <div className="relative mt-8 grid gap-5">
            {rows.map((r) => {
              const inner = (
                <>
                  <span className="rounded-full border border-cinnabar/20 bg-card p-2.5 text-cinnabar">
                    <r.icon />
                  </span>
                  <span>
                    <span className="block text-xs uppercase tracking-[0.2em] text-muted">{r.label}</span>
                    <span className="block whitespace-pre-line text-ink">{r.value}</span>
                  </span>
                </>
              );
              return r.href ? (
                <a key={r.label} href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="flex items-start gap-4 hover:[&_span]:text-cinnabar">
                  {inner}
                </a>
              ) : (
                <div key={r.label} className="flex items-start gap-4">
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
        {formOn ? (
          <div className="card p-8 md:p-10">
            <ContactForm
              t={{
                yourName: t.yourName,
                yourEmail: t.yourEmail,
                yourPhone: t.yourPhone,
                subject: t.subject,
                message: t.message,
                send: t.send,
                sending: t.sending,
                sent: t.sent,
                failed: t.failed,
              }}
            />
          </div>
        ) : null}
      </div>
    </Wrap>
  );
}
