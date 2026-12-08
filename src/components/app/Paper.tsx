import type { PaperType } from "@/lib/types";
import { PAGE_W, PAGE_H } from "@/lib/types";

export const PAPERS: { id: PaperType; name: string }[] = [
  { id: "lisa", name: "Lisa" },
  { id: "pautada", name: "Pautada" },
  { id: "quadriculada", name: "Quadriculada" },
  { id: "pontilhada", name: "Pontilhada" },
  { id: "cornell", name: "Cornell" },
  { id: "checklist", name: "Checklist" },
  { id: "musical", name: "Musical" },
  { id: "planner", name: "Planner semanal" },
];

const DAYS = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];

/** Fundo da folha em SVG, em coordenadas A4 (794x1123). */
export function PaperBg({ type, color, line }: { type: PaperType; color: string; line: string }) {
  const W = PAGE_W, H = PAGE_H;
  const lines: React.ReactNode[] = [];
  if (type === "pautada" || type === "cornell") {
    for (let y = 120; y < H - 40; y += 32) lines.push(<line key={y} x1={type === "cornell" ? 0 : 40} x2={W - 40} y1={y} y2={y} stroke={line} strokeWidth={1.2} />);
    if (type === "pautada") lines.push(<line key="m" x1={90} x2={90} y1={0} y2={H} stroke="#f2a7c3" strokeWidth={1.5} />);
  }
  if (type === "cornell") {
    lines.push(<line key="c1" x1={230} x2={230} y1={100} y2={H - 220} stroke={line} strokeWidth={2.5} />);
    lines.push(<line key="c2" x1={0} x2={W} y1={H - 220} y2={H - 220} stroke={line} strokeWidth={2.5} />);
    lines.push(<line key="c3" x1={0} x2={W} y1={100} y2={100} stroke={line} strokeWidth={2.5} />);
    lines.push(<text key="t1" x={20} y={88} fontSize={16} fill={line}>Tópicos</text>, <text key="t2" x={250} y={88} fontSize={16} fill={line}>Anotações</text>, <text key="t3" x={20} y={H - 195} fontSize={16} fill={line}>Resumo</text>);
  }
  if (type === "checklist") {
    for (let y = 120; y < H - 40; y += 44) {
      lines.push(<rect key={"b" + y} x={50} y={y - 24} width={20} height={20} rx={5} fill="none" stroke={line} strokeWidth={1.6} />);
      lines.push(<line key={y} x1={85} x2={W - 50} y1={y} y2={y} stroke={line} strokeWidth={1} />);
    }
  }
  if (type === "musical") {
    for (let s = 110; s < H - 80; s += 110)
      for (let k = 0; k < 5; k++) lines.push(<line key={s + "-" + k} x1={40} x2={W - 40} y1={s + k * 12} y2={s + k * 12} stroke={line} strokeWidth={1.2} />);
  }
  if (type === "planner") {
    const top = 110, rowH = (H - top - 40) / 4;
    for (let i = 0; i < 8; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 30 + col * ((W - 60) / 2), y = top + row * rowH;
      lines.push(<rect key={"p" + i} x={x + 6} y={y + 6} width={(W - 60) / 2 - 12} height={rowH - 12} rx={14} fill="none" stroke={line} strokeWidth={1.6} />);
      lines.push(<text key={"pt" + i} x={x + 22} y={y + 34} fontSize={18} fill={line} fontWeight={600}>{DAYS[i] ?? "Notas"}</text>);
    }
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
      <defs>
        <pattern id={`grid-${type}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0 H0 V24" fill="none" stroke={line} strokeWidth="0.8" />
        </pattern>
        <pattern id={`dots-${type}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="12" cy="12" r="1.6" fill={line} />
        </pattern>
      </defs>
      <rect width={W} height={H} fill={color} />
      {type === "quadriculada" && <rect width={W} height={H} fill={`url(#grid-${type})`} />}
      {type === "pontilhada" && <rect width={W} height={H} fill={`url(#dots-${type})`} />}
      {lines}
    </svg>
  );
}
