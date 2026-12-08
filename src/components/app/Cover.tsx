import type { Cover } from "@/lib/types";
import { StickerSvg } from "./stickers";

export const COVER_COLORS = ["#c8b6ff", "#e7c6ff", "#ffc8dd", "#ffafcc", "#bde0fe", "#cdeac0", "#ffe5b4", "#b8a1e3"];
export const COVER_PATTERNS: Cover["pattern"][] = ["liso", "bolinhas", "listras", "xadrez", "estrelas"];

function patternCss(p: Cover["pattern"]): string {
  switch (p) {
    case "bolinhas": return "radial-gradient(rgba(255,255,255,.55) 2.5px, transparent 3px) 0 0/18px 18px";
    case "listras": return "repeating-linear-gradient(45deg, rgba(255,255,255,.35) 0 10px, transparent 10px 22px)";
    case "xadrez": return "linear-gradient(90deg, rgba(255,255,255,.3) 50%, transparent 50%) 0 0/28px 28px, linear-gradient(rgba(255,255,255,.3) 50%, transparent 50%) 0 0/28px 28px";
    case "estrelas": return "radial-gradient(circle at 20% 30%, rgba(255,255,255,.8) 1.5px, transparent 2px) 0 0/40px 40px, radial-gradient(circle at 70% 70%, rgba(255,255,255,.6) 1px, transparent 1.5px) 0 0/30px 30px";
    default: return "none";
  }
}

export function CoverArt({ cover, title, className = "" }: { cover: Cover; title: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-r-2xl rounded-l-md shadow-[var(--shadow-soft)] ${className}`} style={{ backgroundColor: cover.color }}>
      {cover.image ? <img src={cover.image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0" style={{ background: patternCss(cover.pattern) }} />}
      <div className="absolute inset-y-0 left-0 w-3 bg-black/10" />
      <div className="absolute inset-x-4 top-1/3 rounded-xl bg-white/80 px-3 py-2 text-center shadow-sm">
        <div className="truncate font-display text-xl" style={{ color: cover.titleColor }}>{title}</div>
      </div>
      {cover.sticker && <StickerSvg id={cover.sticker} className="absolute right-3 bottom-3 size-12" />}
    </div>
  );
}
