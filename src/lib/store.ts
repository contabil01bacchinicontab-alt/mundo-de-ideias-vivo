import { useSyncExternalStore } from "react";
import { get, set } from "idb-keyval";
import type { AppState, Notebook, Page, PageElement, PaperType, Section, Stroke, Settings } from "./types";
import { pageFromSheet, getSheet } from "./sheets";

const KEY = "meu-mundo-de-ideias:v1";

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const emptyState = (): AppState => ({
  version: 1,
  notebooks: [],
  pages: [],
  fonts: [],
  userArt: [],
  settings: { theme: "lavanda", dark: false, view: "grade", stylusOnly: false },
  recent: [],
});

let state: AppState = emptyState();
let loaded = false;
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;
export let saveError: string | null = null;

/** Completa campos ausentes sem descartar nada (dados antigos continuam válidos). */
export function normalize(raw: Partial<AppState>): AppState {
  const base = emptyState();
  return {
    version: 1,
    notebooks: Array.isArray(raw.notebooks) ? raw.notebooks : [],
    pages: (Array.isArray(raw.pages) ? raw.pages : []).map((p) => ({
      ...p,
      elements: p.elements ?? [],
      strokes: p.strokes ?? [],
      paperColor: p.paperColor ?? "#ffffff",
      lineColor: p.lineColor ?? "#c9bfe6",
      sectionId: p.sectionId ?? null,
    })),
    fonts: Array.isArray(raw.fonts) ? raw.fonts : [],
    userArt: Array.isArray(raw.userArt) ? raw.userArt : [],
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    recent: Array.isArray(raw.recent) ? raw.recent : [],
  };
}

export async function loadState() {
  if (loaded) return;
  try {
    const raw = (await get(KEY)) as Partial<AppState> | undefined;
    if (raw) state = normalize(raw);
  } catch (e) {
    console.error(e);
  }
  loaded = true;
  emit();
}

function emit() {
  listeners.forEach((l) => l());
}

function persist() {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    set(KEY, state)
      .then(() => { saveError = null; })
      .catch((e: unknown) => { saveError = String(e); console.error(e); });
  }, 250);
}

export function flushSave() {
  if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
  return set(KEY, state);
}

function update(fn: (s: AppState) => AppState) {
  state = fn(state);
  emit();
  persist();
}

export const getState = () => state;
export const isLoaded = () => loaded;

export function useApp<T>(sel: (s: AppState) => T): T {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => sel(state),
    () => sel(emptyState()),
  );
}
export function useLoaded() {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => loaded,
    () => false,
  );
}

const now = () => Date.now();

/* ---------- Cadernos ---------- */
export function createNotebook(title: string, color = "#c8b6ff"): Notebook {
  const nb: Notebook = {
    id: uid(), title: title.trim() || "Novo caderno",
    cover: { color, pattern: "bolinhas", sticker: "estrela", titleColor: "#3b2a5c" },
    sections: [], order: state.notebooks.length, createdAt: now(), updatedAt: now(),
  };
  update((s) => ({ ...s, notebooks: [...s.notebooks, nb] }));
  addPage(nb.id, null, "Página 1");
  return nb;
}

export function updateNotebook(id: string, patch: Partial<Notebook>) {
  update((s) => ({ ...s, notebooks: s.notebooks.map((n) => n.id === id ? { ...n, ...patch, updatedAt: now() } : n) }));
}

export function deleteNotebook(id: string) {
  update((s) => {
    const pageIds = new Set(s.pages.filter((p) => p.notebookId === id).map((p) => p.id));
    return {
      ...s,
      notebooks: s.notebooks.filter((n) => n.id !== id),
      pages: s.pages.filter((p) => p.notebookId !== id),
      recent: s.recent.filter((r) => !pageIds.has(r.pageId)),
    };
  });
}

export function duplicateNotebook(id: string) {
  const nb = state.notebooks.find((n) => n.id === id);
  if (!nb) return;
  const secMap = new Map<string, string>();
  const sections = nb.sections.map((sc) => { const nid = uid(); secMap.set(sc.id, nid); return { ...sc, id: nid }; });
  const copy: Notebook = { ...structuredClone(nb), id: uid(), title: nb.title + " (cópia)", sections, order: state.notebooks.length, createdAt: now(), updatedAt: now() };
  const pages = state.pages.filter((p) => p.notebookId === id).map((p) => ({
    ...structuredClone(p), id: uid(), notebookId: copy.id,
    sectionId: p.sectionId ? secMap.get(p.sectionId) ?? null : null,
  }));
  update((s) => ({ ...s, notebooks: [...s.notebooks, copy], pages: [...s.pages, ...pages] }));
  return copy;
}

function moveInList<T extends { id: string; order: number }>(list: T[], id: string, dir: -1 | 1): T[] {
  const sorted = [...list].sort((a, b) => a.order - b.order);
  const i = sorted.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= sorted.length) return list;
  const a = sorted[i]; const b = sorted[j];
  if (!a || !b) return list;
  sorted[i] = b; sorted[j] = a;
  return sorted.map((x, k) => ({ ...x, order: k }));
}

export function moveNotebook(id: string, dir: -1 | 1) {
  update((s) => ({ ...s, notebooks: moveInList(s.notebooks, id, dir) }));
}

/* ---------- Seções / divisórias ---------- */
export function addSection(nbId: string, name: string, color: string) {
  const nb = state.notebooks.find((n) => n.id === nbId);
  if (!nb) return;
  const sec: Section = { id: uid(), name: name.trim() || "Nova seção", color, order: nb.sections.length };
  updateNotebook(nbId, { sections: [...nb.sections, sec] });
  return sec;
}
export function updateSection(nbId: string, secId: string, patch: Partial<Section>) {
  const nb = state.notebooks.find((n) => n.id === nbId);
  if (!nb) return;
  updateNotebook(nbId, { sections: nb.sections.map((s) => s.id === secId ? { ...s, ...patch } : s) });
}
export function moveSection(nbId: string, secId: string, dir: -1 | 1) {
  const nb = state.notebooks.find((n) => n.id === nbId);
  if (!nb) return;
  updateNotebook(nbId, { sections: moveInList(nb.sections, secId, dir) });
}
export function duplicateSection(nbId: string, secId: string) {
  const nb = state.notebooks.find((n) => n.id === nbId);
  const sec = nb?.sections.find((s) => s.id === secId);
  if (!nb || !sec) return;
  const copy: Section = { ...sec, id: uid(), name: sec.name + " (cópia)", order: nb.sections.length };
  const pages = state.pages.filter((p) => p.sectionId === secId).map((p) => ({ ...structuredClone(p), id: uid(), sectionId: copy.id, order: p.order + 1000 }));
  update((s) => ({
    ...s,
    notebooks: s.notebooks.map((n) => n.id === nbId ? { ...n, sections: [...n.sections, copy], updatedAt: now() } : n),
    pages: [...s.pages, ...pages],
  }));
}
/** Excluir seção: as páginas dela ficam "Sem seção" (não são apagadas). */
export function deleteSection(nbId: string, secId: string) {
  update((s) => ({
    ...s,
    notebooks: s.notebooks.map((n) => n.id === nbId ? { ...n, sections: n.sections.filter((x) => x.id !== secId) } : n),
    pages: s.pages.map((p) => p.sectionId === secId ? { ...p, sectionId: null } : p),
  }));
}

/* ---------- Páginas ---------- */
export function notebookPages(s: AppState, nbId: string) {
  return s.pages.filter((p) => p.notebookId === nbId).sort((a, b) => a.order - b.order);
}

export function addPage(nbId: string, sectionId: string | null, title?: string, init?: Partial<Page>): Page {
  const count = state.pages.filter((p) => p.notebookId === nbId).length;
  const page: Page = {
    id: uid(), notebookId: nbId, sectionId, title: title ?? `Página ${count + 1}`,
    order: count, paper: "pautada", paperColor: "#ffffff", lineColor: "#c9bfe6",
    elements: [], strokes: [], createdAt: now(), updatedAt: now(), ...init,
  };
  update((s) => ({ ...s, pages: [...s.pages, page] }));
  return page;
}

export function updatePage(id: string, patch: Partial<Page>) {
  update((s) => ({ ...s, pages: s.pages.map((p) => p.id === id ? { ...p, ...patch, updatedAt: now() } : p) }));
}

export function duplicatePage(id: string) {
  const p = state.pages.find((x) => x.id === id);
  if (!p) return;
  const copy: Page = { ...structuredClone(p), id: uid(), title: p.title + " (cópia)", order: p.order + 0.5, createdAt: now(), updatedAt: now() };
  update((s) => {
    const pages = [...s.pages, copy];
    const nbPages = pages.filter((x) => x.notebookId === p.notebookId).sort((a, b) => a.order - b.order);
    const orderMap = new Map(nbPages.map((x, i) => [x.id, i]));
    return { ...s, pages: pages.map((x) => orderMap.has(x.id) ? { ...x, order: orderMap.get(x.id) ?? x.order } : x) };
  });
  return copy;
}

export function deletePage(id: string) {
  update((s) => ({ ...s, pages: s.pages.filter((p) => p.id !== id), recent: s.recent.filter((r) => r.pageId !== id) }));
}

export function movePage(id: string, dir: -1 | 1) {
  const p = state.pages.find((x) => x.id === id);
  if (!p) return;
  update((s) => {
    const mine = s.pages.filter((x) => x.notebookId === p.notebookId);
    const moved = moveInList(mine, id, dir);
    const map = new Map(moved.map((x) => [x.id, x]));
    return { ...s, pages: s.pages.map((x) => map.get(x.id) ?? x) };
  });
}

/** Nova página a partir de uma folha da biblioteca. */
export function addSheetPage(nbId: string, sectionId: string | null, sheetId: string): Page | undefined {
  const sh = getSheet(sheetId);
  if (!sh) return;
  return addPage(nbId, sectionId, undefined, pageFromSheet(sh));
}

export function setPaper(id: string, paper: PaperType) { updatePage(id, { paper }); }

export function touchRecent(pageId: string) {
  update((s) => ({ ...s, recent: [{ pageId, at: now() }, ...s.recent.filter((r) => r.pageId !== pageId)].slice(0, 12) }));
}

/* ---------- Elementos e traços ---------- */
export function addElement(pageId: string, el: Omit<PageElement, "id" | "z">) {
  const p = state.pages.find((x) => x.id === pageId);
  if (!p) return;
  const z = Math.max(0, ...p.elements.map((e) => e.z)) + 1;
  const full: PageElement = { ...el, id: uid(), z };
  updatePage(pageId, { elements: [...p.elements, full] });
  return full;
}
export function updateElement(pageId: string, elId: string, patch: Partial<PageElement>) {
  const p = state.pages.find((x) => x.id === pageId);
  if (!p) return;
  updatePage(pageId, { elements: p.elements.map((e) => e.id === elId ? { ...e, ...patch } : e) });
}
export function deleteElement(pageId: string, elId: string) {
  const p = state.pages.find((x) => x.id === pageId);
  if (!p) return;
  updatePage(pageId, { elements: p.elements.filter((e) => e.id !== elId) });
}
export function duplicateElement(pageId: string, elId: string) {
  const p = state.pages.find((x) => x.id === pageId);
  const e = p?.elements.find((x) => x.id === elId);
  if (!e) return;
  const { id: _id, z: _z, ...rest } = structuredClone(e);
  return addElement(pageId, { ...rest, x: e.x + 24, y: e.y + 24 });
}
export function addStroke(pageId: string, st: Stroke) {
  const p = state.pages.find((x) => x.id === pageId);
  if (!p) return;
  updatePage(pageId, { strokes: [...p.strokes, st] });
}
export function setStrokes(pageId: string, strokes: Stroke[]) { updatePage(pageId, { strokes }); }

/* ---------- Configurações, fontes, backup ---------- */
export function updateSettings(patch: Partial<Settings>) {
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}
export function addFont(name: string, data: string) {
  update((s) => ({ ...s, fonts: [...s.fonts, { id: uid(), name, data }] }));
}
export function addUserArt(name: string, data: string) {
  const art = { id: uid(), name, data };
  update((s) => ({ ...s, userArt: [...s.userArt, art] }));
  return art;
}
export function removeUserArt(id: string) {
  update((s) => ({ ...s, userArt: s.userArt.filter((a) => a.id !== id) }));
}
export function removeFont(id: string) {
  update((s) => ({ ...s, fonts: s.fonts.filter((f) => f.id !== id) }));
}

/** Restaura um backup MESCLANDO por id: nada que já existe e não está no backup é apagado. */
export function mergeBackup(raw: unknown): { notebooks: number; pages: number } {
  if (!raw || typeof raw !== "object") throw new Error("Arquivo inválido");
  const b = normalize(raw as Partial<AppState>);
  if (!b.notebooks.length && !b.pages.length) throw new Error("O backup não contém cadernos");
  update((s) => {
    const nbs = new Map(s.notebooks.map((n) => [n.id, n]));
    b.notebooks.forEach((n) => nbs.set(n.id, n));
    const pgs = new Map(s.pages.map((p) => [p.id, p]));
    b.pages.forEach((p) => pgs.set(p.id, p));
    const fonts = new Map(s.fonts.map((f) => [f.id, f]));
    b.fonts.forEach((f) => fonts.set(f.id, f));
    const art = new Map(s.userArt.map((a) => [a.id, a]));
    b.userArt.forEach((a) => art.set(a.id, a));
    return { ...s, notebooks: [...nbs.values()], pages: [...pgs.values()], fonts: [...fonts.values()], userArt: [...art.values()] };
  });
  return { notebooks: b.notebooks.length, pages: b.pages.length };
}

/* ---------- Busca ---------- */
export interface SearchHit { kind: "caderno" | "pagina" | "conteudo"; notebookId: string; pageId?: string; title: string; snippet?: string }

export function search(s: AppState, q: string): SearchHit[] {
  const term = q.trim().toLowerCase();
  if (!term) return [];
  const hits: SearchHit[] = [];
  for (const n of s.notebooks) if (n.title.toLowerCase().includes(term)) hits.push({ kind: "caderno", notebookId: n.id, title: n.title });
  for (const p of s.pages) {
    const nb = s.notebooks.find((n) => n.id === p.notebookId);
    if (!nb) continue;
    if (p.title.toLowerCase().includes(term)) hits.push({ kind: "pagina", notebookId: nb.id, pageId: p.id, title: `${nb.title} › ${p.title}` });
    for (const e of p.elements) {
      const texts = [e.text ?? "", ...(e.items ?? []).map((i) => i.text)];
      const found = texts.find((t) => t.toLowerCase().includes(term));
      if (found) { hits.push({ kind: "conteudo", notebookId: nb.id, pageId: p.id, title: `${nb.title} › ${p.title}`, snippet: found.slice(0, 120) }); break; }
    }
  }
  return hits;
}
