import { forwardRef } from "react";
import type { Page, Stroke } from "@/lib/types";
import { PAGE_W, PAGE_H } from "@/lib/types";
import { PaperBg } from "./Paper";
import { ElementView } from "./ElementView";

export function strokePath(s: Stroke) {
  const p = s.points;
  if (p.length < 2) return "";
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length; i += 2) d += ` L${p[i]} ${p[i + 1]}`;
  if (p.length === 2) d += ` L${(p[0] ?? 0) + 0.1} ${p[1]}`;
  return d;
}

export function StrokesSvg({ strokes }: { strokes: Stroke[] }) {
  return (
    <svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      {strokes.map((s) => (
        <path key={s.id} d={strokePath(s)} fill="none" stroke={s.color} strokeWidth={s.size}
          strokeLinecap="round" strokeLinejoin="round" opacity={s.tool === "highlighter" ? 0.35 : 1} />
      ))}
    </svg>
  );
}

/** Página estática em tamanho A4 real (794x1123), usada em miniaturas e exportação. */
export const PageView = forwardRef<HTMLDivElement, { page: Page }>(function PageView({ page }, ref) {
  return (
    <div ref={ref} className="relative overflow-hidden bg-white" style={{ width: PAGE_W, height: PAGE_H }}>
      <PaperBg type={page.paper} color={page.paperColor} line={page.lineColor} />
      {[...page.elements].sort((a, b) => a.z - b.z).map((el) => (
        <div key={el.id} className="absolute" style={{ left: el.x, top: el.y, width: el.w, height: el.h, transform: `rotate(${el.rot}deg)` }}>
          <ElementView el={el} />
        </div>
      ))}
      <StrokesSvg strokes={page.strokes} />
    </div>
  );
});

export function PageThumb({ page, width = 140 }: { page: Page; width?: number }) {
  const s = width / PAGE_W;
  return (
    <div className="overflow-hidden rounded-lg border border-border shadow-sm" style={{ width, height: PAGE_H * s }}>
      <div style={{ transform: `scale(${s})`, transformOrigin: "top left" }}>
        <PageView page={page} />
      </div>
    </div>
  );
}
