import type { Binding, DecorArea, DecorArt, Page, PaperType } from "./types";

export type SheetCategory = "basicas" | "fofuras" | "natureza" | "animais" | "doces" | "sazonal" | "meus-temas";

export const CATEGORIES: { id: SheetCategory; name: string }[] = [
  { id: "basicas", name: "Básicas" },
  { id: "fofuras", name: "Fofuras" },
  { id: "natureza", name: "Natureza" },
  { id: "animais", name: "Bichinhos" },
  { id: "doces", name: "Doces" },
  { id: "sazonal", name: "Sazonais" },
  { id: "meus-temas", name: "Meus temas" },
];

export const RULINGS: { id: PaperType; name: string }[] = [
  { id: "pautada", name: "Pautada" },
  { id: "fichario", name: "Fichário" },
  { id: "quadriculada", name: "Quadriculada" },
  { id: "pontilhada", name: "Pontilhada" },
  { id: "lisa", name: "Sem pauta" },
];

export interface SheetCollection {
  id: string; name: string; category: SheetCategory; description: string;
  paperColor: string; lineColor: string; marginColor: string; accent: string;
  /** Adesivos originais usados na decoração. */
  art: string[];
  /** Tema pessoal: decoração com espaços para figurinhas da usuária. */
  personal?: boolean;
}

export interface SheetDesign {
  id: string; collectionId: string; name: string;
  ruling: PaperType; binding: Binding;
  paperColor: string; lineColor: string; marginColor: string; accent: string;
  decor: Partial<Record<DecorArea, DecorArt>>;
}

export const COLLECTIONS: SheetCollection[] = [
  { id: "classica", name: "Clássica", category: "basicas", description: "Folhas de caderno sem decoração", paperColor: "#fffdf8", lineColor: "#b9c6e4", marginColor: "#ec8fa8", accent: "#c8b6ff", art: [] },
  { id: "borboletas", name: "Borboletas", category: "natureza", description: "Asas delicadas nos cantos", paperColor: "#fffdf9", lineColor: "#cfc2ee", marginColor: "#e99ac0", accent: "#c8b6ff", art: ["borboleta", "flor", "brilho"] },
  { id: "flores", name: "Flores", category: "natureza", description: "Jardim de flores na borda", paperColor: "#fffaf6", lineColor: "#f0c4d4", marginColor: "#e584ab", accent: "#ffc8dd", art: ["flor", "folha", "borboleta"] },
  { id: "ursinhos", name: "Ursinhos", category: "animais", description: "Ursinhos fofinhos e corações", paperColor: "#fffaf3", lineColor: "#e2cdb8", marginColor: "#d9a184", accent: "#f3d6c1", art: ["ursinho", "coracao", "laco"] },
  { id: "gatinhos", name: "Gatinhos", category: "animais", description: "Gatinhos espiando a página", paperColor: "#fdfcff", lineColor: "#c9c3ea", marginColor: "#b79be8", accent: "#e6dcff", art: ["gatinho", "estrela", "coracao"] },
  { id: "doces", name: "Doces", category: "doces", description: "Cupcakes, pirulitos e granulado", paperColor: "#fffaf8", lineColor: "#f5c8d6", marginColor: "#f19bb8", accent: "#ffe0ec", art: ["cupcake", "pirulito", "coracao"] },
  { id: "unicornios", name: "Unicórnios", category: "fofuras", description: "Arco-íris, nuvens e brilhos", paperColor: "#fdfbff", lineColor: "#d3c8f2", marginColor: "#c59cf0", accent: "#e7d8ff", art: ["unicornio", "arcoiris", "brilho"] },
  { id: "kawaii", name: "Kawaii", category: "fofuras", description: "Carinhas sorridentes e fofuras", paperColor: "#fffdf9", lineColor: "#cfe0f2", marginColor: "#f2a2c0", accent: "#d6ecff", art: ["nuvem", "estrela", "coracao", "lua"] },
  { id: "natal", name: "Natal", category: "sazonal", description: "Pinheiros e estrelinhas", paperColor: "#fffdf7", lineColor: "#c8dcc8", marginColor: "#d66b6b", accent: "#cdeac0", art: ["pinheiro", "estrela", "laco"] },
  { id: "pascoa", name: "Páscoa", category: "sazonal", description: "Ovinhos coloridos e flores", paperColor: "#fffef8", lineColor: "#d9d2ef", marginColor: "#e7a6c4", accent: "#fff1b8", art: ["ovo", "flor", "coracao"] },
  { id: "primavera", name: "Primavera", category: "sazonal", description: "Sol, flores e folhinhas", paperColor: "#fffef6", lineColor: "#c9e2c4", marginColor: "#e9a2b6", accent: "#d8f5e1", art: ["sol", "flor", "folha"] },
  { id: "halloween", name: "Halloween fofo", category: "sazonal", description: "Aboboras e luas sorridentes", paperColor: "#fffaf3", lineColor: "#e8cfb4", marginColor: "#e59a4f", accent: "#ffe3cc", art: ["abobora", "lua", "estrela"] },
  // Temas pessoais: apenas paleta e espaços; a usuária coloca as próprias figurinhas.
  { id: "tema-morango", name: "Meu tema Morango", category: "meus-temas", description: "Vermelho e rosa, com espaços para suas figurinhas", paperColor: "#fffafa", lineColor: "#f3c0c8", marginColor: "#e0566d", accent: "#ffd6dc", art: [], personal: true },
  { id: "tema-laco", name: "Meu tema Laço rosa", category: "meus-temas", description: "Rosa e branco, com espaços para suas figurinhas", paperColor: "#fffbfd", lineColor: "#f6c6dc", marginColor: "#f07aa8", accent: "#ffe0ef", art: [], personal: true },
  { id: "tema-heroi", name: "Meu tema Heróis", category: "meus-temas", description: "Vermelho, azul e dourado, com espaços para suas figurinhas", paperColor: "#fdfdff", lineColor: "#c3cde8", marginColor: "#d64545", accent: "#d6e2ff", art: [], personal: true },
  { id: "tema-magia", name: "Meu tema Magia", category: "meus-temas", description: "Bordô e dourado, com espaços para suas figurinhas", paperColor: "#fffcf4", lineColor: "#e3d3b0", marginColor: "#8c2f3a", accent: "#f3e3b8", art: [], personal: true },
  { id: "tema-castelo", name: "Meu tema Castelo encantado", category: "meus-temas", description: "Azul e lilás, com espaços para suas figurinhas", paperColor: "#fcfdff", lineColor: "#c7d3f0", marginColor: "#7f8fe0", accent: "#dfe6ff", art: [], personal: true },
];

const VARIANTS: { key: string; name: string; ruling: PaperType; binding: Binding; layout: (a: string[], personal: boolean) => SheetDesign["decor"] }[] = [
  { key: "espiral", name: "Pautada com espiral", ruling: "pautada", binding: "espiral",
    layout: (a, p) => p ? { header: "slot", "canto-id": "slot" } : { "canto-sd": a[0] ?? "estrela", "canto-id": a[1] ?? "coracao" } },
  { key: "fichario", name: "Folha de fichário", ruling: "fichario", binding: "furos",
    layout: (a, p) => p ? { "canto-sd": "slot", footer: "slot" } : { header: a[0] ?? "estrela", "canto-id": a[2] ?? a[0] ?? "brilho" } },
  { key: "quadriculada", name: "Quadriculada", ruling: "quadriculada", binding: "espiral",
    layout: (a, p) => p ? { "canto-se": "slot", "canto-sd": "slot" } : { "canto-se": a[1] ?? "flor", "canto-sd": a[0] ?? "estrela" } },
  { key: "pontilhada", name: "Pontilhada", ruling: "pontilhada", binding: "nenhuma",
    layout: (a, p) => p ? { footer: "slot" } : { footer: a[0] ?? "estrela", borda: a[2] ?? a[0] ?? "brilho" } },
  { key: "lisa", name: "Sem pauta", ruling: "lisa", binding: "nenhuma",
    layout: (a, p) => p ? { header: "slot", "canto-ie": "slot", "canto-id": "slot" } : { header: a[0] ?? "estrela", "canto-ie": a[1] ?? "coracao", "canto-id": a[2] ?? a[0] ?? "brilho" } },
  { key: "borda", name: "Pautada com borda", ruling: "pautada", binding: "nenhuma",
    layout: (a, p) => p ? { borda: "slot", "canto-sd": "slot" } : { borda: a[0] ?? "estrela", "canto-sd": a[1] ?? a[0] ?? "coracao" } },
];

export const SHEETS: SheetDesign[] = COLLECTIONS.flatMap((c) =>
  VARIANTS.map((v) => ({
    id: `${c.id}-${v.key}`, collectionId: c.id, name: v.name, ruling: v.ruling, binding: v.binding,
    paperColor: c.paperColor, lineColor: c.lineColor, marginColor: c.marginColor, accent: c.accent,
    decor: c.art.length || c.personal ? v.layout(c.art, !!c.personal) : {},
  })),
);

const byId = new Map(SHEETS.map((s) => [s.id, s]));
export const getSheet = (id: string | undefined) => (id ? byId.get(id) : undefined);
export const getCollection = (id: string) => COLLECTIONS.find((c) => c.id === id);

/** Campos de página criados a partir de uma folha. */
export function pageFromSheet(s: SheetDesign): Partial<Page> {
  return { sheetId: s.id, paper: s.ruling, paperColor: s.paperColor, lineColor: s.lineColor, binding: s.binding };
}

/** Decoração efetiva: a da folha com as trocas feitas pela usuária. */
export function effectiveDecor(page: Pick<Page, "sheetId" | "decorOverrides">): Partial<Record<DecorArea, DecorArt>> {
  const base = getSheet(page.sheetId)?.decor ?? {};
  const out: Partial<Record<DecorArea, DecorArt>> = { ...base };
  for (const [k, v] of Object.entries(page.decorOverrides ?? {}) as [DecorArea, DecorArt][]) {
    if (v === "") delete out[k]; else out[k] = v;
  }
  return out;
}

export interface SheetFilter { q?: string; cat?: string; ruling?: string }
export function filterSheets(f: SheetFilter): SheetDesign[] {
  const q = (f.q ?? "").trim().toLowerCase();
  return SHEETS.filter((s) => {
    const c = getCollection(s.collectionId);
    if (!c) return false;
    if (f.cat && c.category !== f.cat) return false;
    if (f.ruling && s.ruling !== f.ruling) return false;
    if (q && !`${c.name} ${s.name} ${c.description}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

/** Página de prévia (não salva) para miniaturas. */
export function previewPage(s: SheetDesign): Page {
  return { id: "preview-" + s.id, notebookId: "", sectionId: null, title: s.name, order: 0, elements: [], strokes: [], createdAt: 0, updatedAt: 0, decorOverrides: {}, ...pageFromSheet(s) } as Page;
}

export const DECOR_AREAS: { id: DecorArea; name: string }[] = [
  { id: "header", name: "Cabeçalho" }, { id: "footer", name: "Rodapé" },
  { id: "canto-se", name: "Canto sup. esquerdo" }, { id: "canto-sd", name: "Canto sup. direito" },
  { id: "canto-ie", name: "Canto inf. esquerdo" }, { id: "canto-id", name: "Canto inf. direito" },
  { id: "borda", name: "Borda direita" },
];
