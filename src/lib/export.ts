import { toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import type { AppState } from "./types";

/** Gera o PDF como arquivo (Blob) para compartilhar. */
export async function pdfBlobFromNodes(nodes: HTMLElement[]): Promise<Blob> {
  if (!nodes.length) throw new Error("Nenhuma página selecionada");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!node) continue;
    const img = await toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: "#ffffff" });
    if (i > 0) pdf.addPage();
    pdf.addImage(img, "PNG", 0, 0, 210, 297);
  }
  return pdf.output("blob");
}

/** Gera um PDF A4 vertical a partir de nós DOM de página (794x1123). */
export async function exportNodesToPdf(nodes: HTMLElement[], filename: string) {
  if (!nodes.length) throw new Error("Nenhuma página para exportar");
  const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (!node) continue;
    const img = await toPng(node, { pixelRatio: 2, cacheBust: true, backgroundColor: "#ffffff" });
    if (i > 0) pdf.addPage();
    pdf.addImage(img, "PNG", 0, 0, 210, 297);
  }
  pdf.save(filename.replace(/[^\p{L}\p{N} _-]/gu, "").trim() + ".pdf");
}

export function downloadBackup(state: AppState) {
  const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() })], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `meu-mundo-de-ideias-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function fileToDataUrl(file: File, maxSide = 1400): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Não foi possível ler o arquivo"));
    reader.onload = () => {
      const src = String(reader.result);
      if (!file.type.startsWith("image/") || file.type === "image/svg+xml") return resolve(src);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.88));
      };
      img.onerror = () => reject(new Error("Imagem inválida"));
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
