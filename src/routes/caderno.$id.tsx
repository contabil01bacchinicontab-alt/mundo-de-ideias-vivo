import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Plus, Palette, FileDown, MoreVertical, Pencil, Copy, Trash2, ArrowUp, ArrowDown, FolderInput, LayoutTemplate, ImagePlus } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AppHeader, EmptyState, LoadingGate } from "@/components/app/AppShell";
import { CoverArt, COVER_COLORS, COVER_PATTERNS } from "@/components/app/Cover";
import { PromptDialog } from "@/components/app/PromptDialog";
import { PageThumb, PageView } from "@/components/app/PageView";
import { STICKERS, StickerSvg } from "@/components/app/stickers";
import { TEMPLATES } from "@/lib/templates";
import { exportNodesToPdf, fileToDataUrl } from "@/lib/export";
import {
  addPage, addSection, deletePage, deleteSection, duplicatePage, duplicateSection, movePage, moveSection, updateNotebook, updatePage, updateSection, useApp,
} from "@/lib/store";
import type { Page, Section } from "@/lib/types";

export const Route = createFileRoute("/caderno/$id")({
  head: () => ({
    meta: [
      { title: "Caderno — Meu Mundo de Ideias" },
      { name: "description", content: "Páginas, divisórias e capa do seu caderno." },
      { property: "og:title", content: "Caderno — Meu Mundo de Ideias" },
      { property: "og:description", content: "Páginas, divisórias e capa do seu caderno." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotebookPage,
});

const TAB_COLORS = ["#c8b6ff", "#ffafcc", "#bde0fe", "#cdeac0", "#ffe5b4", "#e7c6ff"];

function NotebookPage() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <LoadingGate><NotebookContent /></LoadingGate>
    </div>
  );
}

function NotebookContent() {
  const { id } = Route.useParams();
  const nb = useApp((s) => s.notebooks.find((n) => n.id === id));
  const allPages = useApp((s) => s.pages);
  const navigate = useNavigate();
  const [tab, setTab] = useState<string>("todas");
  const [delPage, setDelPage] = useState<Page | null>(null);
  const [delSec, setDelSec] = useState<Section | null>(null);
  const [renamePage, setRenamePage] = useState<Page | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [exporting, setExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  if (!nb) return <main className="mx-auto max-w-3xl p-6"><EmptyState title="Caderno não encontrado" text="Ele pode ter sido excluído." action={<Link to="/" className="chip chip-on">Voltar ao início</Link>} /></main>;

  const pages = allPages.filter((p) => p.notebookId === nb.id).sort((a, b) => a.order - b.order);
  const sections = [...nb.sections].sort((a, b) => a.order - b.order);
  const shown = tab === "todas" ? pages : tab === "sem" ? pages.filter((p) => !p.sectionId) : pages.filter((p) => p.sectionId === tab);
  const currentSection = sections.find((s) => s.id === tab) ?? null;

  const newPage = (tpl?: (typeof TEMPLATES)[number]) => {
    const p = addPage(nb.id, currentSection?.id ?? null, tpl ? tpl.name : undefined, tpl ? { paper: tpl.paper, elements: tpl.build() } : undefined);
    toast.success("Página criada");
    void navigate({ to: "/pagina/$id", params: { id: p.id } });
  };

  const exportPdf = async () => {
    setExporting(true);
    await new Promise((r) => setTimeout(r, 100));
    try {
      const nodes = [...(exportRef.current?.querySelectorAll<HTMLElement>("[data-export-page]") ?? [])];
      await exportNodesToPdf(nodes, nb.title);
      toast.success("PDF do caderno gerado");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível gerar o PDF"); }
    setExporting(false);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Link to="/" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" />Meus cadernos</Link>
      <div className="grid gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <CoverArt cover={nb.cover} title={nb.title} className="aspect-[3/4] w-full max-w-[220px]" />
          <CoverEditor nbId={nb.id} />
          <button type="button" className="chip w-full justify-center" onClick={() => void exportPdf()} disabled={exporting || !pages.length}><FileDown className="size-4" />{exporting ? "Gerando PDF…" : "Exportar caderno (PDF)"}</button>
        </aside>

        <section className="min-w-0">
          <h1 className="mb-3 truncate font-display text-4xl text-primary">{nb.title}</h1>

          {/* Abas / divisórias */}
          <div className="mb-4 flex items-end gap-1 overflow-x-auto border-b-2 border-border pb-0" role="tablist" aria-label="Divisórias">
            <Tab active={tab === "todas"} color="var(--muted)" onClick={() => setTab("todas")}>Todas</Tab>
            <Tab active={tab === "sem"} color="var(--muted)" onClick={() => setTab("sem")}>Sem seção</Tab>
            {sections.map((s) => <Tab key={s.id} active={tab === s.id} color={s.color} onClick={() => setTab(s.id)}>{s.name}</Tab>)}
            <PromptDialog title="Nova divisória" label="Nome da divisória" initial="Nova seção" confirm="Criar"
              onSubmit={(v) => { const s = addSection(nb.id, v, TAB_COLORS[sections.length % TAB_COLORS.length] ?? "#c8b6ff"); if (s) { setTab(s.id); toast.success("Divisória criada"); } }}
              trigger={<button type="button" className="mb-1 ml-1 chip"><Plus className="size-4" />Divisória</button>} />
          </div>

          {currentSection && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <PromptDialog title="Renomear divisória" label="Nome" initial={currentSection.name} onSubmit={(v) => { updateSection(nb.id, currentSection.id, { name: v }); toast.success("Divisória renomeada"); }}
                trigger={<button type="button" className="chip"><Pencil className="size-4" />Renomear</button>} />
              <div className="flex items-center gap-1">{TAB_COLORS.map((c) => <button key={c} type="button" aria-label={`Cor da aba ${c}`} onClick={() => updateSection(nb.id, currentSection.id, { color: c })} className={`size-7 rounded-full border-2 ${currentSection.color === c ? "border-primary" : "border-transparent"}`} style={{ background: c }} />)}</div>
              <button type="button" className="chip" onClick={() => moveSection(nb.id, currentSection.id, -1)} aria-label="Mover divisória para a esquerda"><ArrowUp className="size-4 -rotate-90" /></button>
              <button type="button" className="chip" onClick={() => moveSection(nb.id, currentSection.id, 1)} aria-label="Mover divisória para a direita"><ArrowDown className="size-4 -rotate-90" /></button>
              <button type="button" className="chip" onClick={() => { duplicateSection(nb.id, currentSection.id); toast.success("Divisória duplicada"); }}><Copy className="size-4" />Duplicar</button>
              <button type="button" className="chip text-destructive" onClick={() => setDelSec(currentSection)}><Trash2 className="size-4" />Excluir</button>
            </div>
          )}

          <div className="mb-4 flex flex-wrap gap-2">
            <button type="button" className="chip chip-on" onClick={() => newPage()}><Plus className="size-4" />Nova página</button>
            <Dialog>
              <DialogTrigger asChild><button type="button" className="chip"><LayoutTemplate className="size-4" />Página de modelo</button></DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader><DialogTitle>Escolha um modelo</DialogTitle></DialogHeader>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {TEMPLATES.map((t) => (
                    <button key={t.id} type="button" onClick={() => newPage(t)} className="rounded-xl border border-border p-3 text-left hover:bg-muted">
                      <div className="font-semibold">{t.name}</div><div className="text-xs text-muted-foreground">{t.description}</div>
                    </button>
                  ))}
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {shown.length === 0 ? (
            <EmptyState title="Nenhuma página aqui" text="Crie uma página em branco ou use um modelo pronto." />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {shown.map((p) => {
                const sec = sections.find((s) => s.id === p.sectionId);
                const idx = pages.findIndex((x) => x.id === p.id);
                return (
                  <li key={p.id} className="relative">
                    <Link to="/pagina/$id" params={{ id: p.id }} className="block" aria-label={`Abrir ${p.title}`}>
                      <PageThumb page={p} width={170} />
                    </Link>
                    <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1">
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium">{p.title}</div>
                        {sec && <span className="inline-block rounded-full px-2 text-[11px]" style={{ background: sec.color }}>{sec.name}</span>}
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><button type="button" aria-label={`Opções da página ${p.title}`} className="grid size-9 place-items-center rounded-full hover:bg-muted"><MoreVertical className="size-4" /></button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onSelect={() => { setRenamePage(p); setRenameVal(p.title); }}><Pencil className="size-4" />Renomear</DropdownMenuItem>
                          <DropdownMenuItem onSelect={() => { duplicatePage(p.id); toast.success("Página duplicada"); }}><Copy className="size-4" />Duplicar</DropdownMenuItem>
                          <DropdownMenuItem disabled={idx === 0} onSelect={() => movePage(p.id, -1)}><ArrowUp className="size-4" />Mover para antes</DropdownMenuItem>
                          <DropdownMenuItem disabled={idx === pages.length - 1} onSelect={() => movePage(p.id, 1)}><ArrowDown className="size-4" />Mover para depois</DropdownMenuItem>
                          <DropdownMenuSub>
                            <DropdownMenuSubTrigger><FolderInput className="size-4" />Mover para divisória</DropdownMenuSubTrigger>
                            <DropdownMenuSubContent>
                              <DropdownMenuItem onSelect={() => updatePage(p.id, { sectionId: null })}>Sem seção</DropdownMenuItem>
                              {sections.map((s) => <DropdownMenuItem key={s.id} onSelect={() => { updatePage(p.id, { sectionId: s.id }); toast.success(`Movida para ${s.name}`); }}>{s.name}</DropdownMenuItem>)}
                            </DropdownMenuSubContent>
                          </DropdownMenuSub>
                          <DropdownMenuItem className="text-destructive" onSelect={() => setDelPage(p)}><Trash2 className="size-4" />Excluir</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {exporting && (
        <div ref={exportRef} aria-hidden className="pointer-events-none fixed top-0 left-[-10000px]">
          {pages.map((p) => <div key={p.id} data-export-page><PageView page={p} /></div>)}
        </div>
      )}

      <Dialog open={!!renamePage} onOpenChange={(o) => !o && setRenamePage(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Renomear página</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (renamePage && renameVal.trim()) { updatePage(renamePage.id, { title: renameVal.trim() }); toast.success("Página renomeada"); setRenamePage(null); } }}>
            <label className="block text-sm">Nome<input autoFocus className="field mt-1" value={renameVal} onChange={(e) => setRenameVal(e.target.value)} /></label>
            <div className="flex justify-end gap-2"><button type="button" className="chip" onClick={() => setRenamePage(null)}>Cancelar</button><button type="submit" className="chip chip-on">Salvar</button></div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!delPage} onOpenChange={(o) => !o && setDelPage(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Excluir “{delPage?.title}”?</AlertDialogTitle><AlertDialogDescription>Esta página e tudo o que há nela serão excluídos.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => { if (delPage) { deletePage(delPage.id); toast.success("Página excluída"); } setDelPage(null); }}>Excluir</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!delSec} onOpenChange={(o) => !o && setDelSec(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Excluir divisória “{delSec?.name}”?</AlertDialogTitle><AlertDialogDescription>As páginas desta divisória não serão apagadas: elas vão para “Sem seção”.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancelar</AlertDialogCancel><AlertDialogAction onClick={() => { if (delSec) { deleteSection(nb.id, delSec.id); setTab("todas"); toast.success("Divisória excluída"); } setDelSec(null); }}>Excluir</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}

function Tab({ active, color, onClick, children }: { active: boolean; color: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" role="tab" aria-selected={active} onClick={onClick}
      className={`shrink-0 rounded-t-xl px-4 text-sm font-medium transition ${active ? "py-2.5 text-foreground shadow-sm" : "py-1.5 text-foreground/70 opacity-80 hover:opacity-100"}`}
      style={{ background: color }}>{children}</button>
  );
}

function CoverEditor({ nbId }: { nbId: string }) {
  const nb = useApp((s) => s.notebooks.find((n) => n.id === nbId));
  const fileRef = useRef<HTMLInputElement>(null);
  if (!nb) return null;
  const set = (p: Partial<typeof nb.cover>) => updateNotebook(nb.id, { cover: { ...nb.cover, ...p } });
  return (
    <Dialog>
      <DialogTrigger asChild><button type="button" className="chip w-full justify-center"><Palette className="size-4" />Personalizar capa</button></DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader><DialogTitle>Personalizar capa</DialogTitle></DialogHeader>
        <div className="grid gap-4 sm:grid-cols-[150px_minmax(0,1fr)]">
          <CoverArt cover={nb.cover} title={nb.title} className="aspect-[3/4] w-[150px]" />
          <div className="space-y-3">
            <div><div className="mb-1 text-sm">Cor</div><div className="flex flex-wrap gap-2">{COVER_COLORS.map((c) => <button key={c} type="button" aria-label={`Cor ${c}`} onClick={() => set({ color: c })} className={`size-8 rounded-full border-2 ${nb.cover.color === c ? "border-primary" : "border-transparent"}`} style={{ background: c }} />)}<input type="color" aria-label="Cor personalizada" value={nb.cover.color} onChange={(e) => set({ color: e.target.value })} className="size-8" /></div></div>
            <div><div className="mb-1 text-sm">Estampa</div><div className="flex flex-wrap gap-2">{COVER_PATTERNS.map((p) => <button key={p} type="button" className={`chip capitalize ${nb.cover.pattern === p ? "chip-on" : ""}`} onClick={() => set({ pattern: p })}>{p}</button>)}</div></div>
            <div><div className="mb-1 text-sm">Cor do título</div><input type="color" aria-label="Cor do título" value={nb.cover.titleColor} onChange={(e) => set({ titleColor: e.target.value })} /></div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="chip" onClick={() => fileRef.current?.click()}><ImagePlus className="size-4" />Foto na capa</button>
              {nb.cover.image && <button type="button" className="chip" onClick={() => { const { image: _i, ...rest } = nb.cover; updateNotebook(nb.id, { cover: rest }); }}>Remover foto</button>}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Enviar foto da capa" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { set({ image: await fileToDataUrl(f, 900) }); toast.success("Foto aplicada"); } catch { toast.error("Não foi possível usar essa imagem"); } }} />
            </div>
          </div>
        </div>
        <div><div className="mb-1 text-sm">Adesivo da capa</div>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-9">
            <button type="button" className={`chip justify-center ${!nb.cover.sticker ? "chip-on" : ""}`} onClick={() => { const { sticker: _s, ...rest } = nb.cover; updateNotebook(nb.id, { cover: rest }); }}>Nenhum</button>
            {STICKERS.map((s) => <button key={s.id} type="button" aria-label={s.name} onClick={() => set({ sticker: s.id })} className={`rounded-lg p-1 ${nb.cover.sticker === s.id ? "bg-accent ring-2 ring-primary" : "bg-muted"}`}><StickerSvg id={s.id} className="size-9" /></button>)}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
