export default function SectionTitle({
  zh,
  title,
  index,
  align = "left",
}: {
  zh?: string;
  title: string;
  index?: number;
  align?: "left" | "center";
}) {
  return (
    <div className={`mb-10 md:mb-14 ${align === "center" ? "text-center" : ""}`}>
      <div className={`flex items-center gap-3 text-cinnabar ${align === "center" ? "justify-center" : ""}`}>
        {typeof index === "number" ? (
          <span className="font-serif text-sm italic text-gold">{String(index).padStart(2, "0")}</span>
        ) : null}
        <span className="h-px w-8 bg-cinnabar/60" />
        {zh ? <span lang="zh-Hans" className="zh text-sm tracking-[0.3em]">{zh}</span> : null}
      </div>
      <h2 className="mt-3 font-serif text-4xl font-semibold leading-tight text-ink md:text-5xl">{title}</h2>
    </div>
  );
}
