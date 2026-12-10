import type { Page } from "./types";
import { PAGE_W, PAGE_H } from "./types";

export type ShareFormat = "pagina" | "quadrado" | "retrato" | "story";
export const FORMATS: { id: ShareFormat; name: string; w: number; h: number }[] = [
  { id: "pagina", name: "Página inteira", w: PAGE_W * 2, h: PAGE_H * 2 },
  { id: "quadrado", name: "Quadrado 1:1", w: 1080, h: 1080 },
  { id: "retrato", name: "Retrato 4:5", w: 1080, h: 1350 },
  { id: "story", name: "Story 9:16", w: 1080, h: 1920 },
];

export function formatSize(f: ShareFormat) {
  const x = FORMATS.find((v) => v.id === f) ?? FORMATS[0];
  return { w: x?.w ?? 1080, h: x?.h ?? 1080 };
}

/** Onde a folha é desenhada na imagem final. zoom 1 = folha inteira com margem; ox/oy em -1..1 deslocam. */
export function layoutPage(f: ShareFormat, zoom = 1, ox = 0, oy = 0) {
  const { w, h } = formatSize(f);
  if (f === "pagina") return { w, h, x: 0, y: 0, dw: w, dh: h };
  const fit = Math.min((w * 0.88) / PAGE_W, (h * 0.88) / PAGE_H);
  const s = fit * Math.max(0.5, Math.min(4, zoom));
  const dw = PAGE_W * s, dh = PAGE_H * s;
  return { w, h, dw, dh, x: (w - dw) / 2 + ox * w * 0.5, y: (h - dh) / 2 + oy * h * 0.5 };
}

/** Cópia da página para exportar; a original não é alterada. */
export function pageForExport(page: Page, hidePrivate: boolean, hidden: Set<string> = new Set()): Page {
  return { ...page, elements: page.elements.filter((e) => !(hidePrivate && e.private) && !hidden.has(e.id)) };
}

export async function composeImage(src: string, f: ShareFormat, opts: { zoom: number; ox: number; oy: number; background: string }, canvas?: HTMLCanvasElement) {
  const img = new Image();
  await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("Falha ao montar a imagem")); img.src = src; });
  const L = layoutPage(f, opts.zoom, opts.ox, opts.oy);
  const c = canvas ?? document.createElement("canvas");
  c.width = L.w; c.height = L.h;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("Seu navegador não conseguiu gerar a imagem");
  ctx.fillStyle = opts.background; ctx.fillRect(0, 0, L.w, L.h);
  if (f !== "pagina") { ctx.shadowColor = "rgba(60,40,90,0.25)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; }
  ctx.drawImage(img, L.x, L.y, L.dw, L.dh);
  return c;
}

export function canvasToBlob(c: HTMLCanvasElement, type: "image/png" | "image/jpeg", quality = 0.92): Promise<Blob> {
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Não foi possível gerar o arquivo"))), type, quality));
}

export const safeName = (s: string) => s.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "pagina";

/** Abre o menu de compartilhar do aparelho; sem suporte, baixa o arquivo. Retorna o que aconteceu. */
export async function shareOrDownload(blob: Blob, filename: string, title: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], filename, { type: blob.type });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title }); return "shared"; }
    catch (e) { if (e instanceof DOMException && e.name === "AbortError") return "cancelled"; }
  }
  downloadBlob(blob, filename);
  return "downloaded";
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
