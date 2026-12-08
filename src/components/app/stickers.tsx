import type { ReactNode } from "react";

/** Adesivos originais desenhados em SVG (viewBox 0 0 100 100). */
export const STICKERS: { id: string; name: string; cat: string; svg: ReactNode }[] = [
  { id: "coracao", name: "Coração", cat: "Fofos", svg: <path d="M50 85 C15 60 8 40 20 25 C32 12 46 18 50 30 C54 18 68 12 80 25 C92 40 85 60 50 85Z" fill="#f7a8c4" stroke="#d66b97" strokeWidth="3" /> },
  { id: "estrela", name: "Estrela", cat: "Fofos", svg: <path d="M50 8 L61 38 L93 39 L67 58 L77 90 L50 71 L23 90 L33 58 L7 39 L39 38Z" fill="#ffe08a" stroke="#e0a93b" strokeWidth="3" strokeLinejoin="round" /> },
  { id: "lua", name: "Lua", cat: "Céu", svg: <path d="M62 10 A40 40 0 1 0 90 66 A32 32 0 1 1 62 10Z" fill="#cdb8ff" stroke="#8d6fd6" strokeWidth="3" /> },
  { id: "sol", name: "Sol", cat: "Céu", svg: <g><circle cx="50" cy="50" r="20" fill="#ffd36b" stroke="#e5a52e" strokeWidth="3" />{[0,45,90,135,180,225,270,315].map((a) => <rect key={a} x="47" y="8" width="6" height="16" rx="3" fill="#ffc14d" transform={`rotate(${a} 50 50)`} />)}</g> },
  { id: "nuvem", name: "Nuvem", cat: "Céu", svg: <path d="M25 75 A16 16 0 0 1 24 43 A20 20 0 0 1 60 32 A18 18 0 0 1 82 50 A13 13 0 0 1 78 75Z" fill="#eef0ff" stroke="#9aa3e0" strokeWidth="3" /> },
  { id: "flor", name: "Flor", cat: "Natureza", svg: <g>{[0,72,144,216,288].map((a) => <ellipse key={a} cx="50" cy="28" rx="13" ry="20" fill="#f9c6dd" stroke="#e08ab0" strokeWidth="2" transform={`rotate(${a} 50 50)`} />)}<circle cx="50" cy="50" r="11" fill="#ffd98a" stroke="#e0a93b" strokeWidth="2" /></g> },
  { id: "folha", name: "Folha", cat: "Natureza", svg: <g><path d="M20 80 C20 40 45 15 85 15 C85 55 60 80 20 80Z" fill="#bfe8c9" stroke="#5fae78" strokeWidth="3" /><path d="M22 78 L70 30" stroke="#5fae78" strokeWidth="3" /></g> },
  { id: "borboleta", name: "Borboleta", cat: "Natureza", svg: <g><ellipse cx="30" cy="38" rx="20" ry="16" fill="#d7c4ff" stroke="#8d6fd6" strokeWidth="2" /><ellipse cx="70" cy="38" rx="20" ry="16" fill="#d7c4ff" stroke="#8d6fd6" strokeWidth="2" /><ellipse cx="34" cy="64" rx="14" ry="12" fill="#f9c6dd" stroke="#e08ab0" strokeWidth="2" /><ellipse cx="66" cy="64" rx="14" ry="12" fill="#f9c6dd" stroke="#e08ab0" strokeWidth="2" /><rect x="47" y="28" width="6" height="48" rx="3" fill="#6b4fa8" /></g> },
  { id: "laco", name: "Laço", cat: "Fofos", svg: <g><path d="M50 50 L15 28 L15 72Z" fill="#f7a8c4" stroke="#d66b97" strokeWidth="3" strokeLinejoin="round" /><path d="M50 50 L85 28 L85 72Z" fill="#f7a8c4" stroke="#d66b97" strokeWidth="3" strokeLinejoin="round" /><circle cx="50" cy="50" r="9" fill="#e584ab" /></g> },
  { id: "xicara", name: "Xícara", cat: "Rotina", svg: <g><path d="M20 40 H70 V65 A20 20 0 0 1 50 85 H40 A20 20 0 0 1 20 65Z" fill="#f3d9c4" stroke="#b58565" strokeWidth="3" /><path d="M70 47 A12 12 0 0 1 70 70" fill="none" stroke="#b58565" strokeWidth="4" /><path d="M35 15 Q40 25 35 32 M50 12 Q55 22 50 32" stroke="#c9a8e8" strokeWidth="3" fill="none" /></g> },
  { id: "livro", name: "Livro", cat: "Estudos", svg: <g><path d="M10 25 Q30 18 50 28 Q70 18 90 25 V80 Q70 72 50 82 Q30 72 10 80Z" fill="#e7ddff" stroke="#7d62c8" strokeWidth="3" /><path d="M50 28 V82" stroke="#7d62c8" strokeWidth="3" /></g> },
  { id: "lapis", name: "Lápis", cat: "Estudos", svg: <g transform="rotate(-35 50 50)"><rect x="15" y="40" width="58" height="20" fill="#ffd36b" stroke="#c99a2e" strokeWidth="2" /><path d="M73 40 L90 50 L73 60Z" fill="#f3d9c4" stroke="#c99a2e" strokeWidth="2" /><rect x="8" y="40" width="9" height="20" fill="#f7a8c4" stroke="#d66b97" strokeWidth="2" /></g> },
  { id: "check", name: "Feito!", cat: "Rotina", svg: <g><circle cx="50" cy="50" r="38" fill="#c8f0d4" stroke="#5fae78" strokeWidth="3" /><path d="M30 52 L45 66 L72 36" stroke="#3f8f5b" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g> },
  { id: "balao", name: "Balão de fala", cat: "Rotina", svg: <path d="M15 20 H85 A8 8 0 0 1 93 28 V62 A8 8 0 0 1 85 70 H40 L25 85 L28 70 H15 A8 8 0 0 1 7 62 V28 A8 8 0 0 1 15 20Z" fill="#fff" stroke="#9b7fe0" strokeWidth="3" /> },
  { id: "moeda", name: "Moeda", cat: "Finanças", svg: <g><circle cx="50" cy="50" r="36" fill="#ffe08a" stroke="#d39b2a" strokeWidth="4" /><text x="50" y="62" textAnchor="middle" fontSize="34" fontWeight="700" fill="#b07a12">$</text></g> },
  { id: "brilho", name: "Brilho", cat: "Fofos", svg: <path d="M50 5 Q55 45 95 50 Q55 55 50 95 Q45 55 5 50 Q45 45 50 5Z" fill="#e6d8ff" stroke="#9b7fe0" strokeWidth="3" /> },
  { id: "pomba", name: "Coração com raios", cat: "Devocional", svg: <g>{[0,40,80,120,160,200,240,280,320].map((a) => <rect key={a} x="48" y="2" width="4" height="12" rx="2" fill="#ffd36b" transform={`rotate(${a} 50 50)`} />)}<path d="M50 78 C25 60 20 45 28 35 C36 26 46 30 50 38 C54 30 64 26 72 35 C80 45 75 60 50 78Z" fill="#f9c6dd" stroke="#e08ab0" strokeWidth="3" /></g> },
  { id: "alvo", name: "Meta", cat: "Metas", svg: <g><circle cx="50" cy="50" r="38" fill="#f9c6dd" stroke="#d66b97" strokeWidth="3" /><circle cx="50" cy="50" r="25" fill="#fff" /><circle cx="50" cy="50" r="12" fill="#cdb8ff" /></g> },
];

export function StickerSvg({ id, className }: { id: string; className?: string }) {
  const s = STICKERS.find((x) => x.id === id);
  return (
    <svg viewBox="0 0 100 100" className={className} aria-label={s?.name ?? "Adesivo"} role="img">
      {s?.svg ?? <circle cx="50" cy="50" r="40" fill="#ddd" />}
    </svg>
  );
}
