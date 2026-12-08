import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  StickyNote, PenTool, FileText, Type, Sticker, File as FileIcon, Palette, MousePointer2, Highlighter,
  Eraser, Trash2, Copy, RotateCw, Pencil, ImagePlus, ListChecks, Square, ChevronDown, ArrowUpToLine, ArrowDownToLine, Undo2,
} from "lucide-react";
import type { Page, PageElement, Stroke } from "@/lib/types";
import { PAGE_W, PAGE_H } from "@/lib/types";
import {
  addElement, updateElement, deleteElement, duplicateElement, addStroke, setStrokes, updatePage, uid, useApp,
} from "@/lib/store";
import { PaperBg, PAPERS } from "./Paper";
import { ElementView } from "./ElementView";
import { StrokesSvg, strokePath } from "./PageView";
import { STICKERS, StickerSvg } from "./stickers";
import { TEMPLATES } from "@/lib/templates";
import { fileToDataUrl } from "@/lib/export";
import { SYSTEM_FONTS } from "./fonts";
import { ConfirmButton } from "./ConfirmButton";

type Tool = "select" | "pen" | "highlighter" | "eraser";
type Cat = "postits" | "ferramentas" | "folha" | "fontes" | "adesivos" | "pagina" | "aparencia" | "elemento";

const INK = ["#3b2a5c", "#6b4fa8", "#9b7fe0", "#e584ab", "#d64545", "#3f8f5b", "#2f6fb0", "#e0a93b", "#000000"];
const HL = ["#fff176", "#f8bbd0", "#d1c4e9", "#b2ebf2", "#c8e6c9"];
const POSTIT = ["#fff3a8", "#ffd6e7", "#e6dcff", "#d8f5e1", "#d6ecff", "#ffe3cc"];
const PAPER_COLORS = ["#ffffff", "#fffaf2", "#fbf7ff", "#fff5f8", "#f5fbff", "#f7fff7"];
const LINE_COLORS = ["#c9bfe6", "#f2b8cf", "#b8d6f2", "#c9c9c9", "#a8d8b9"];

export function PageEditor({ page }: { page: Page }) {
  const fonts = useApp((s) => s.fonts);
  const stylusOnly = useApp((s) => s.settings.stylusOnly);
  const wrapRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);
  const [tool, setTool] = useState<Tool>("select");
  const [penColor, setPenColor] = useState(INK[0] ?? "#000");
  const [penSize, setPenSize] = useState(3);
  const [hlColor, setHlColor] = useState(HL[0] ?? "#ff0");
  const [hlSize, setHlSize] = useState(18);
  const [eraserSize, setEraserSize] = useState(20);
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [cat, setCat] = useState<Cat | null>(null);
  const [draft, setDraft] = useState<Stroke | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const drag = useRef<{ mode: "move" | "resize" | "rotate"; id: string; sx: number; sy: number; el: PageElement } | null>(null);

  const sel = page.elements.find((e) => e.id === selected) ?? null;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.clientWidth - 24;
      setScale(Math.max(0.25, Math.min(1.2, w / PAGE_W)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const toPage = (cx: number, cy: number) => {
    const r = pageRef.current?.getBoundingClientRect();
    if (!r) return { x: 0, y: 0 };
    return { x: (cx - r.left) / scale, y: (cy - r.top) / scale };
  };

  /* ---------- Desenho ---------- */
  const onDrawDown = (e: React.PointerEvent) => {
    if (tool === "select") return;
    if (stylusOnly && e.pointerType === "touch") return;
    (e.target as Element).setPointerCapture(e.pointerId);
    const p = toPage(e.clientX, e.clientY);
    if (tool === "eraser") { erase(p.x, p.y); setDraft({ id: "eraser", tool: "pen", color: "", size: 0, points: [] }); return; }
    setDraft({ id: uid(), tool, color: tool === "pen" ? penColor : hlColor, size: tool === "pen" ? penSize : hlSize, points: [Math.round(p.x), Math.round(p.y)] });
  };
  const onDrawMove = (e: React.PointerEvent) => {
    if (!draft) return;
    const p = toPage(e.clientX, e.clientY);
    if (tool === "eraser") { erase(p.x, p.y); return; }
    setDraft({ ...draft, points: [...draft.points, Math.round(p.x), Math.round(p.y)] });
  };
  const onDrawUp = () => {
    if (draft && tool !== "eraser" && draft.points.length >= 2) addStroke(page.id, draft);
    setDraft(null);
  };
  const erase = (x: number, y: number) => {
    const r2 = eraserSize * eraserSize;
    const keep = page.strokes.filter((s) => {
      for (let i = 0; i < s.points.length; i += 2) {
        const dx = (s.points[i] ?? 0) - x, dy = (s.points[i + 1] ?? 0) - y;
        if (dx * dx + dy * dy < r2 + (s.size / 2) ** 2) return false;
      }
      return true;
    });
    if (keep.length !== page.strokes.length) setStrokes(page.id, keep);
  };

  /* ---------- Manipulação de elementos ---------- */
  const startDrag = (e: React.PointerEvent, el: PageElement, mode: "move" | "resize" | "rotate") => {
    if (tool !== "select") return;
    e.stopPropagation();
    if (editing === el.id && mode === "move") return;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    setSelected(el.id);
    if (editing && editing !== el.id) setEditing(null);
    const p = toPage(e.clientX, e.clientY);
    drag.current = { mode, id: el.id, sx: p.x, sy: p.y, el: { ...el } };
  };
  const onDragMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toPage(e.clientX, e.clientY);
    const dx = p.x - d.sx, dy = p.y - d.sy;
    if (d.mode === "move") {
      updateElement(page.id, d.id, { x: Math.round(d.el.x + dx), y: Math.round(d.el.y + dy) });
    } else if (d.mode === "resize") {
      const keep = d.el.type === "sticker" || d.el.type === "image";
      let w = Math.max(30, d.el.w + dx), h = Math.max(24, d.el.h + dy);
      if (keep) { const k = Math.max(w / d.el.w, h / d.el.h); w = d.el.w * k; h = d.el.h * k; }
      updateElement(page.id, d.id, { w: Math.round(w), h: Math.round(h) });
    } else {
      const cx = d.el.x + d.el.w / 2, cy = d.el.y + d.el.h / 2;
      let a = (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI + 90;
      if (Math.abs(a % 90) < 4) a = Math.round(a / 90) * 90;
      updateElement(page.id, d.id, { rot: Math.round(a) });
    }
  };
  const endDrag = () => { drag.current = null; };

  /* ---------- Inserção ---------- */
  const center = (w: number, h: number) => ({ x: Math.round(PAGE_W / 2 - w / 2), y: Math.round(PAGE_H / 3 - h / 2) });
  const insert = (el: Omit<PageElement, "id" | "z">) => {
    const created = addElement(page.id, el);
    if (created) { setTool("select"); setSelected(created.id); }
    return created;
  };
  const addText = () => { const c = insert({ type: "text", ...center(320, 80), w: 320, h: 80, rot: 0, text: "Escreva aqui", fontSize: 22 }); if (c) setEditing(c.id); };
  const addPostit = (color: string) => insert({ type: "postit", ...center(220, 200), w: 220, h: 200, rot: -2, text: "Minha ideia", color, fontSize: 18 });
  const addChecklist = () => insert({ type: "checklist", ...center(320, 160), w: 320, h: 160, rot: 0, fontSize: 18, items: [{ id: uid(), text: "Tarefa 1", done: false }, { id: uid(), text: "Tarefa 2", done: false }, { id: uid(), text: "Tarefa 3", done: false }] });
  const addFrame = (borderStyle: NonNullable<PageElement["borderStyle"]>) => insert({ type: "frame", ...center(340, 200), w: 340, h: 200, rot: 0, text: "", color: "#f6f0ff", borderStyle, fontSize: 18 });
  const addSticker = (id: string) => insert({ type: "sticker", ...center(110, 110), w: 110, h: 110, rot: 0, sticker: id });
  const onImage = async (f: File | undefined) => {
    if (!f) return;
    try {
      const src = await fileToDataUrl(f);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 360 / Math.max(img.width, img.height));
        const w = Math.round(img.width * k), h = Math.round(img.height * k);
        insert({ type: "image", ...center(w, h), w, h, rot: 0, src });
        toast.success("Imagem adicionada");
      };
      img.src = src;
    } catch (e) { toast.error(e instanceof Error ? e.message : "Erro ao carregar imagem"); }
    if (fileRef.current) fileRef.current.value = "";
  };

  const patchSel = (p: Partial<PageElement>) => { if (sel) updateElement(page.id, sel.id, p); };
  const reorderZ = (front: boolean) => {
    if (!sel) return;
    const zs = page.elements.map((e) => e.z);
    patchSel({ z: front ? Math.max(...zs) + 1 : Math.min(...zs) - 1 });
  };

  const allFonts = [...SYSTEM_FONTS, ...fonts.map((f) => ({ name: f.name, value: `'${f.name}'` }))];
  const sorted = [...page.elements].sort((a, b) => a.z - b.z);

  const CATS: { id: Cat; label: string; icon: React.ReactNode }[] = [
    { id: "postits", label: "Post-its", icon: <StickyNote className="size-5" /> },
    { id: "ferramentas", label: "Ferramentas", icon: <PenTool className="size-5" /> },
    { id: "folha", label: "Folha e escrita", icon: <FileText className="size-5" /> },
    { id: "fontes", label: "Fontes", icon: <Type className="size-5" /> },
    { id: "adesivos", label: "Adesivos", icon: <Sticker className="size-5" /> },
    { id: "pagina", label: "Página", icon: <FileIcon className="size-5" /> },
    { id: "aparencia", label: "Aparência", icon: <Palette className="size-5" /> },
    { id: "elemento", label: "Elemento", icon: <MousePointer2 className="size-5" /> },
  ];

  const toolBtn = (t: Tool, label: string, icon: React.ReactNode) => (
    <button type="button" onClick={() => { setTool(t); setSelected(null); setEditing(null); }} aria-pressed={tool === t}
      className={`chip ${tool === t ? "chip-on" : ""}`}>{icon}<span>{label}</span></button>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Ferramentas rápidas */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card/70 px-3 py-2 backdrop-blur">
        {toolBtn("select", "Selecionar", <MousePointer2 className="size-4" />)}
        {toolBtn("pen", "Caneta", <Pencil className="size-4" />)}
        {toolBtn("highlighter", "Marca-texto", <Highlighter className="size-4" />)}
        {toolBtn("eraser", "Borracha", <Eraser className="size-4" />)}
        <button type="button" className="chip" disabled={!page.strokes.length} onClick={() => setStrokes(page.id, page.strokes.slice(0, -1))}><Undo2 className="size-4" /><span>Desfazer traço</span></button>
      </div>

      {/* Área da folha */}
      <div ref={wrapRef} className="min-h-0 flex-1 overflow-auto bg-muted/50 p-3">
        <div className="mx-auto" style={{ width: PAGE_W * scale, height: PAGE_H * scale }}>
          <div
            ref={pageRef}
            data-testid="page-surface"
            className="relative origin-top-left overflow-hidden rounded-sm shadow-[var(--shadow-page)]"
            style={{ width: PAGE_W, height: PAGE_H, transform: `scale(${scale})`, touchAction: tool === "select" ? "pan-y" : "none" }}
            onPointerDown={() => { if (tool === "select") { setSelected(null); setEditing(null); } }}
          >
            <PaperBg type={page.paper} color={page.paperColor} line={page.lineColor} />
            {sorted.map((el) => {
              const isSel = selected === el.id;
              return (
                <div
                  key={el.id}
                  data-testid={`el-${el.type}`}
                  className="absolute"
                  style={{ left: el.x, top: el.y, width: el.w, height: el.h, transform: `rotate(${el.rot}deg)`, touchAction: "none", zIndex: isSel ? 5000 : el.z }}
                  onPointerDown={(e) => startDrag(e, el, "move")}
                  onPointerMove={onDragMove}
                  onPointerUp={endDrag}
                  onDoubleClick={() => ["text", "postit", "frame", "checklist"].includes(el.type) && setEditing(el.id)}
                >
                  <ElementView
                    el={el}
                    editing={editing === el.id}
                    onText={(t) => updateElement(page.id, el.id, { text: t })}
                    onToggleItem={(id) => updateElement(page.id, el.id, { items: (el.items ?? []).map((i) => i.id === id ? { ...i, done: !i.done } : i) })}
                    onItemText={(id, t) => updateElement(page.id, el.id, { items: (el.items ?? []).map((i) => i.id === id ? { ...i, text: t } : i) })}
                  />
                  {isSel && (
                    <>
                      <div className="pointer-events-none absolute -inset-1 rounded-md border-2 border-dashed border-primary" />
                      <button type="button" aria-label="Girar elemento" onPointerDown={(e) => startDrag(e, el, "rotate")} onPointerMove={onDragMove} onPointerUp={endDrag}
                        className="handle absolute -top-12 left-1/2 -translate-x-1/2"><RotateCw className="size-5" /></button>
                      <button type="button" aria-label="Redimensionar elemento" onPointerDown={(e) => startDrag(e, el, "resize")} onPointerMove={onDragMove} onPointerUp={endDrag}
                        className="handle absolute -right-5 -bottom-5 cursor-nwse-resize">⤡</button>
                      <button type="button" aria-label="Excluir elemento" onPointerDown={(e) => e.stopPropagation()} onClick={() => { deleteElement(page.id, el.id); setSelected(null); toast.success("Elemento excluído"); }}
                        className="handle handle-danger absolute -top-5 -right-5"><Trash2 className="size-5" /></button>
                    </>
                  )}
                </div>
              );
            })}
            <StrokesSvg strokes={page.strokes} />
            {draft && draft.points.length > 0 && (
              <svg viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} className="pointer-events-none absolute inset-0 h-full w-full">
                <path d={strokePath(draft)} fill="none" stroke={draft.color} strokeWidth={draft.size} strokeLinecap="round" strokeLinejoin="round" opacity={draft.tool === "highlighter" ? 0.35 : 1} />
              </svg>
            )}
            {tool !== "select" && (
              <div data-testid="draw-layer" className="absolute inset-0" style={{ zIndex: 9000, touchAction: "none", cursor: "crosshair" }}
                onPointerDown={onDrawDown} onPointerMove={onDrawMove} onPointerUp={onDrawUp} onPointerCancel={onDrawUp} />
            )}
          </div>
        </div>
      </div>

      {/* Painel expansível */}
      {cat && (
        <div className="max-h-[38vh] overflow-y-auto border-t border-border bg-card px-4 py-3 shadow-[0_-8px_24px_-16px_var(--shadow-color)]" role="region" aria-label={CATS.find((c) => c.id === cat)?.label}>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-display text-lg text-primary">{CATS.find((c) => c.id === cat)?.label}</h3>
            <button type="button" className="chip" onClick={() => setCat(null)} aria-label="Fechar painel"><ChevronDown className="size-4" /></button>
          </div>

          {cat === "postits" && (
            <div className="flex flex-wrap gap-3">
              {POSTIT.map((c) => <button key={c} type="button" aria-label={`Post-it cor ${c}`} onClick={() => addPostit(c)} className="size-16 rounded-md shadow-md transition hover:-translate-y-1" style={{ background: c }} />)}
            </div>
          )}

          {cat === "ferramentas" && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {toolBtn("pen", "Caneta", <Pencil className="size-4" />)}
                {toolBtn("highlighter", "Marca-texto", <Highlighter className="size-4" />)}
                {toolBtn("eraser", "Borracha", <Eraser className="size-4" />)}
                <button type="button" className="chip" onClick={addText}><Type className="size-4" />Texto</button>
                <button type="button" className="chip" onClick={addChecklist}><ListChecks className="size-4" />Checklist</button>
                <button type="button" className="chip" onClick={() => fileRef.current?.click()}><ImagePlus className="size-4" />Imagem</button>
                <button type="button" className="chip" onClick={() => addFrame("dashed")}><Square className="size-4" />Moldura tracejada</button>
                <button type="button" className="chip" onClick={() => addFrame("solid")}><Square className="size-4" />Moldura lisa</button>
                <button type="button" className="chip" onClick={() => addFrame("double")}><Square className="size-4" />Moldura dupla</button>
              </div>
              <Swatches label="Cor da caneta" colors={INK} value={penColor} onChange={(c) => { setPenColor(c); setTool("pen"); }} />
              <Range label="Espessura da caneta" min={1} max={14} value={penSize} onChange={setPenSize} />
              <Swatches label="Cor do marca-texto" colors={HL} value={hlColor} onChange={(c) => { setHlColor(c); setTool("highlighter"); }} />
              <Range label="Espessura do marca-texto" min={8} max={40} value={hlSize} onChange={setHlSize} />
              <Range label="Tamanho da borracha" min={6} max={60} value={eraserSize} onChange={setEraserSize} />
              <ConfirmButton title="Apagar todos os traços?" description="Os desenhos desta página serão removidos. Textos e elementos continuam." onConfirm={() => { setStrokes(page.id, []); toast.success("Traços apagados"); }} className="chip">
                <Trash2 className="size-4" />Apagar todos os traços
              </ConfirmButton>
            </div>
          )}

          {cat === "folha" && (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {PAPERS.map((p) => (
                <button key={p.id} type="button" aria-pressed={page.paper === p.id} onClick={() => updatePage(page.id, { paper: p.id })}
                  className={`overflow-hidden rounded-xl border-2 text-sm ${page.paper === p.id ? "border-primary" : "border-border"}`}>
                  <div className="relative h-20 overflow-hidden bg-white"><div style={{ transform: "scale(0.14)", transformOrigin: "top left", width: PAGE_W, height: PAGE_H, position: "relative" }}><PaperBg type={p.id} color={page.paperColor} line={page.lineColor} /></div></div>
                  <div className="px-2 py-1">{p.name}</div>
                </button>
              ))}
            </div>
          )}

          {cat === "fontes" && (
            <div className="space-y-3">
              {!sel || !["text", "postit", "frame", "checklist"].includes(sel.type) ? (
                <p className="text-sm text-muted-foreground">Selecione um texto, post-it, moldura ou checklist para trocar a fonte. Envie fontes próprias em Configurações.</p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2">
                    {allFonts.map((f) => (
                      <button key={f.name} type="button" className={`chip ${sel.font === f.value ? "chip-on" : ""}`} style={{ fontFamily: f.value }} onClick={() => patchSel({ font: f.value })}>{f.name}</button>
                    ))}
                  </div>
                  <Range label="Tamanho do texto" min={10} max={72} value={sel.fontSize ?? 18} onChange={(v) => patchSel({ fontSize: v })} />
                  <Swatches label="Cor do texto" colors={INK} value={sel.textColor ?? "#3b2a5c"} onChange={(c) => patchSel({ textColor: c })} />
                </>
              )}
            </div>
          )}

          {cat === "adesivos" && (
            <div className="grid grid-cols-5 gap-2 sm:grid-cols-9">
              {STICKERS.map((s) => (
                <button key={s.id} type="button" aria-label={`Adesivo ${s.name}`} title={s.name} onClick={() => addSticker(s.id)} className="rounded-xl bg-muted p-2 transition hover:scale-110">
                  <StickerSvg id={s.id} className="size-12" />
                </button>
              ))}
            </div>
          )}

          {cat === "pagina" && (
            <div className="space-y-3">
              <label className="block text-sm">Nome da página
                <input className="field mt-1" value={page.title} onChange={(e) => updatePage(page.id, { title: e.target.value })} />
              </label>
              <p className="text-sm text-muted-foreground">Aplicar modelo (substitui os elementos desta página):</p>
              <div className="flex flex-wrap gap-2">
                {TEMPLATES.map((t) => (
                  <ConfirmButton key={t.id} className="chip" title={`Aplicar modelo ${t.name}?`} description="Os elementos atuais desta página serão substituídos. Os traços desenhados continuam." confirmLabel="Aplicar"
                    onConfirm={() => { updatePage(page.id, { paper: t.paper, elements: t.build() }); toast.success(`Modelo ${t.name} aplicado`); }}>
                    {t.name}
                  </ConfirmButton>
                ))}
              </div>
            </div>
          )}

          {cat === "aparencia" && (
            <div className="space-y-3">
              <Swatches label="Cor da folha" colors={PAPER_COLORS} value={page.paperColor} onChange={(c) => updatePage(page.id, { paperColor: c })} />
              <Swatches label="Cor das linhas" colors={LINE_COLORS} value={page.lineColor} onChange={(c) => updatePage(page.id, { lineColor: c })} />
            </div>
          )}

          {cat === "elemento" && (
            !sel ? <p className="text-sm text-muted-foreground">Toque em um elemento da página para selecioná-lo.</p> : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {["text", "postit", "frame", "checklist"].includes(sel.type) && <button type="button" className="chip" onClick={() => setEditing(sel.id)}><Pencil className="size-4" />Editar texto</button>}
                  {sel.type === "checklist" && <button type="button" className="chip" onClick={() => patchSel({ items: [...(sel.items ?? []), { id: uid(), text: "Novo item", done: false }], h: sel.h + 36 })}><ListChecks className="size-4" />Adicionar item</button>}
                  {sel.type === "checklist" && (sel.items?.length ?? 0) > 0 && <button type="button" className="chip" onClick={() => patchSel({ items: (sel.items ?? []).slice(0, -1), h: Math.max(60, sel.h - 36) })}>Remover último item</button>}
                  <button type="button" className="chip" onClick={() => { const c = duplicateElement(page.id, sel.id); if (c) setSelected(c.id); }}><Copy className="size-4" />Duplicar</button>
                  <button type="button" className="chip" onClick={() => reorderZ(true)}><ArrowUpToLine className="size-4" />Trazer para frente</button>
                  <button type="button" className="chip" onClick={() => reorderZ(false)}><ArrowDownToLine className="size-4" />Enviar para trás</button>
                  <button type="button" className="chip" onClick={() => patchSel({ rot: 0 })}><RotateCw className="size-4" />Endireitar</button>
                  <button type="button" className="chip text-destructive" onClick={() => { deleteElement(page.id, sel.id); setSelected(null); toast.success("Elemento excluído"); }}><Trash2 className="size-4" />Excluir</button>
                </div>
                <Range label="Girar (graus)" min={-180} max={180} value={sel.rot} onChange={(v) => patchSel({ rot: v })} />
                <Range label="Largura" min={30} max={PAGE_W} value={sel.w} onChange={(v) => patchSel({ w: v })} />
                <Range label="Altura" min={24} max={PAGE_H} value={sel.h} onChange={(v) => patchSel({ h: v })} />
                <Range label="Opacidade (%)" min={10} max={100} value={Math.round((sel.opacity ?? 1) * 100)} onChange={(v) => patchSel({ opacity: v / 100 })} />
                {(sel.type === "postit" || sel.type === "frame") && <Swatches label="Cor de fundo" colors={[...POSTIT, "#f6f0ff", "#ffffff"]} value={sel.color ?? ""} onChange={(c) => patchSel({ color: c })} />}
              </div>
            )
          )}
        </div>
      )}

      {/* Barra inferior compacta */}
      <nav aria-label="Categorias do editor" className="flex gap-1 overflow-x-auto border-t border-border bg-card px-2 py-1.5">
        {CATS.map((c) => (
          <button key={c.id} type="button" aria-expanded={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}
            className={`flex min-w-[76px] flex-1 flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[11px] font-medium transition ${cat === c.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
            {c.icon}<span className="whitespace-nowrap">{c.label}</span>
          </button>
        ))}
      </nav>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Enviar imagem" data-testid="image-input" onChange={(e) => void onImage(e.target.files?.[0])} />
    </div>
  );
}

function Swatches({ label, colors, value, onChange }: { label: string; colors: string[]; value: string; onChange: (c: string) => void }) {
  return (
    <div>
      <div className="mb-1 text-sm">{label}</div>
      <div className="flex flex-wrap items-center gap-2">
        {colors.map((c) => (
          <button key={c} type="button" aria-label={`${label}: ${c}`} aria-pressed={value === c} onClick={() => onChange(c)}
            className={`size-9 rounded-full border-2 ${value === c ? "border-primary ring-2 ring-primary/40" : "border-border"}`} style={{ background: c }} />
        ))}
        <input type="color" aria-label={`${label} personalizada`} value={value.startsWith("#") && value.length === 7 ? value : "#9b7fe0"} onChange={(e) => onChange(e.target.value)} className="size-9 cursor-pointer rounded-full border-0 bg-transparent" />
      </div>
    </div>
  );
}

function Range({ label, min, max, value, onChange }: { label: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="flex justify-between"><span>{label}</span><span className="text-muted-foreground">{value}</span></span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[var(--primary)]" />
    </label>
  );
}
