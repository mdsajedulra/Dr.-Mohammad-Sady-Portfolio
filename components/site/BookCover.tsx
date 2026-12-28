import { mediaUrl } from "@/lib/content";

const PALETTES = [
  { bg: "#a8322d", fg: "#fff4e8", band: "#7e221e" },
  { bg: "#1f3a4a", fg: "#f3eadb", band: "#142834" },
  { bg: "#3f6b5c", fg: "#f6efe2", band: "#2c4e43" },
  { bg: "#e9dcc4", fg: "#3b2a1d", band: "#a8894f" },
  { bg: "#2a2421", fg: "#ecd9b3", band: "#a8894f" },
  { bg: "#6e2a3a", fg: "#f8eadf", band: "#4f1c29" },
];

/** Shows the uploaded cover, or a designed placeholder cover built from the title. */
export default function BookCover({
  data,
  index = 0,
  className = "",
  sizes = "md",
}: {
  data: Record<string, unknown>;
  index?: number;
  className?: string;
  sizes?: "md" | "lg";
}) {
  const src = mediaUrl(data.cover);
  const title = String(data.title || "");
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={title}
        loading="lazy"
        className={`aspect-[3/4] w-full rounded-[6px] object-cover shadow-[0_18px_30px_-18px_rgba(31,27,23,0.6)] ${className}`}
      />
    );
  }
  const p = PALETTES[index % PALETTES.length];
  const ch = String(data.cover_char || "").trim() || (title.match(/[\u4e00-\u9fff]/)?.[0] ?? "书");
  const big = sizes === "lg";
  return (
    <div
      className={`relative aspect-[3/4] w-full overflow-hidden rounded-[6px] shadow-[0_18px_30px_-18px_rgba(31,27,23,0.6)] ${className}`}
      style={{ background: p.bg, color: p.fg }}
      aria-label={title}
      role="img"
    >
      {/* spine shading */}
      <div className="absolute inset-y-0 left-0 w-[7%]" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.22), rgba(0,0,0,0))" }} />
      <div className="absolute inset-x-0 top-[9%] h-[2px] opacity-60" style={{ background: p.fg }} />
      <div className="absolute inset-x-0 bottom-[9%] h-[2px] opacity-60" style={{ background: p.fg }} />
      <div
        lang="zh-Hans"
        className="zh absolute right-[8%] top-[14%] font-bold leading-none opacity-95"
        style={{ fontSize: big ? "9rem" : "clamp(3.5rem, 9vw, 5.5rem)" }}
      >
        {ch}
      </div>
      <div className="absolute inset-x-[10%] bottom-[16%]">
        <div className="font-serif leading-[1.05]" style={{ fontSize: big ? "2rem" : "clamp(1.05rem, 2.2vw, 1.35rem)", fontWeight: 600 }}>
          {title}
        </div>
        {data.level ? (
          <div className="mt-2 text-[0.65rem] uppercase tracking-[0.2em] opacity-80">{String(data.level)}</div>
        ) : null}
      </div>
      <div className="absolute bottom-[4%] left-[10%] h-3 w-3 rounded-[2px]" style={{ background: p.band }} />
    </div>
  );
}
