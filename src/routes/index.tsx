import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Search, Plus, LayoutGrid, List, MoreVertical, Pencil, Copy, Trash2, ArrowUp, ArrowDown, Clock, FileText } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AppHeader, EmptyState, LoadingGate } from "@/components/app/AppShell";
import { CoverArt, COVER_COLORS } from "@/components/app/Cover";
import { PromptDialog } from "@/components/app/PromptDialog";
import { createNotebook, deleteNotebook, duplicateNotebook, moveNotebook, search, updateNotebook, updateSettings, useApp } from "@/lib/store";
import type { Notebook } from "@/lib/types";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Meu Mundo de Ideias — seus cadernos" },
      { name: "description", content: "Seus cadernos digitais com páginas, post-its, adesivos e desenhos." },
      { property: "og:title", content: "Meu Mundo de Ideias" },
      { property: "og:description", content: "Seu caderno e fichário digital pessoal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen">
      <AppHeader />
      <LoadingGate><HomeContent /></LoadingGate>
    </div>
  );
}

function HomeContent() {
  const state = useApp((s) => s);
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [color, setColor] = useState(COVER_COLORS[0] ?? "#c8b6ff");
  const [renaming, setRenaming] = useState<Notebook | null>(null);
  const [renameVal, setRenameVal] = useState("");
  const [deleting, setDeleting] = useState<Notebook | null>(null);
  const view = state.settings.view;
  const notebooks = [...state.notebooks].sort((a, b) => a.order - b.order);
  const hits = useMemo(() => search(state, q), [state, q]);
  const recent = state.recent
    .map((r) => ({ r, page: state.pages.find((p) => p.id === r.pageId) }))
    .filter((x) => x.page)
    .slice(0, 6);

  const create = (title: string) => {
    const nb = createNotebook(title, color);
    toast.success(`Caderno “${nb.title}” criado`);
    void navigate({ to: "/caderno/$id", params: { id: nb.id } });
  };

  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-6">
      <section className="rounded-3xl p-6 sm:p-8" style={{ background: "var(--gradient-hero)" }}>
        <h1 className="font-display text-4xl text-primary sm:text-5xl">Olá! Que ideia vamos guardar hoje?</h1>
        <p className="mt-1 text-muted-foreground">Seus cadernos ficam salvos neste aparelho.</p>
        <div className="relative mt-5 max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
          <input type="search" aria-label="Buscar cadernos, páginas e textos" placeholder="Buscar cadernos, páginas e textos…" value={q} onChange={(e) => setQ(e.target.value)} className="field pl-10" />
        </div>
      </section>

      {q.trim() && (
        <section aria-label="Resultados da busca" className="card-soft p-4">
          <h2 className="mb-2 font-semibold">Resultados para “{q}”</h2>
          {hits.length === 0 ? <p className="text-sm text-muted-foreground">Nada encontrado.</p> : (
            <ul className="divide-y divide-border">
              {hits.map((h, i) => (
                <li key={i}>
                  {h.pageId ? (
                    <Link to="/pagina/$id" params={{ id: h.pageId }} className="block rounded-lg px-2 py-2 hover:bg-muted">
                      <span className="text-xs text-primary uppercase">{h.kind === "pagina" ? "Página" : "Conteúdo"}</span>
                      <div>{h.title}</div>{h.snippet && <div className="truncate text-sm text-muted-foreground">“{h.snippet}”</div>}
                    </Link>
                  ) : (
                    <Link to="/caderno/$id" params={{ id: h.notebookId }} className="block rounded-lg px-2 py-2 hover:bg-muted">
                      <span className="text-xs text-primary uppercase">Caderno</span><div>{h.title}</div>
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <section>
        <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:flex">
          <h2 className="font-display text-3xl text-primary sm:mr-auto">Meus cadernos</h2>
          <div className="flex items-center gap-2">
            <button type="button" className={`chip ${view === "grade" ? "chip-on" : ""}`} aria-label="Ver em grade" aria-pressed={view === "grade"} onClick={() => updateSettings({ view: "grade" })}><LayoutGrid className="size-4" /></button>
            <button type="button" className={`chip ${view === "lista" ? "chip-on" : ""}`} aria-label="Ver em lista" aria-pressed={view === "lista"} onClick={() => updateSettings({ view: "lista" })}><List className="size-4" /></button>
            <PromptDialog title="Novo caderno" label="Nome do caderno" initial="Meu caderno" confirm="Criar" onSubmit={create}
              trigger={<button type="button" className="chip chip-on"><Plus className="size-4" />Criar caderno</button>}>
              <div>
                <div className="mb-1 text-sm">Cor da capa</div>
                <div className="flex flex-wrap gap-2">
                  {COVER_COLORS.map((c) => <button key={c} type="button" aria-label={`Cor ${c}`} aria-pressed={color === c} onClick={() => setColor(c)} className={`size-9 rounded-full border-2 ${color === c ? "border-primary" : "border-transparent"}`} style={{ background: c }} />)}
                </div>
              </div>
            </PromptDialog>
          </div>
        </div>

        {notebooks.length === 0 ? (
          <EmptyState title="Nenhum caderno ainda" text="Crie seu primeiro caderno para começar a escrever, desenhar e colar adesivos." />
        ) : (
          <div className={view === "grade" ? "grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4" : "flex flex-col gap-3"}>
            {notebooks.map((nb, i) => {
              const count = state.pages.filter((p) => p.notebookId === nb.id).length;
              const menu = (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button type="button" aria-label={`Opções do caderno ${nb.title}`} className="grid size-10 shrink-0 place-items-center rounded-full bg-card/90 shadow-sm hover:bg-muted"><MoreVertical className="size-5" /></button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => { setRenaming(nb); setRenameVal(nb.title); }}><Pencil className="size-4" />Renomear</DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => { duplicateNotebook(nb.id); toast.success("Caderno duplicado"); }}><Copy className="size-4" />Duplicar</DropdownMenuItem>
                    <DropdownMenuItem disabled={i === 0} onSelect={() => moveNotebook(nb.id, -1)}><ArrowUp className="size-4" />Mover para antes</DropdownMenuItem>
                    <DropdownMenuItem disabled={i === notebooks.length - 1} onSelect={() => moveNotebook(nb.id, 1)}><ArrowDown className="size-4" />Mover para depois</DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive" onSelect={() => setDeleting(nb)}><Trash2 className="size-4" />Excluir</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              );
              return view === "grade" ? (
                <div key={nb.id} className="group relative">
                  <Link to="/caderno/$id" params={{ id: nb.id }} className="block transition group-hover:-translate-y-1">
                    <CoverArt cover={nb.cover} title={nb.title} className="aspect-[3/4]" />
                  </Link>
                  <div className="absolute top-2 right-2">{menu}</div>
                  <div className="mt-2 px-1 text-sm text-muted-foreground">{count} {count === 1 ? "página" : "páginas"}</div>
                </div>
              ) : (
                <div key={nb.id} className="card-soft grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-3">
                  <CoverArt cover={nb.cover} title="" className="h-16 w-12" />
                  <Link to="/caderno/$id" params={{ id: nb.id }} className="min-w-0">
                    <div className="truncate font-semibold">{nb.title}</div>
                    <div className="text-sm text-muted-foreground">{count} {count === 1 ? "página" : "páginas"} · editado {new Date(nb.updatedAt).toLocaleDateString("pt-BR")}</div>
                  </Link>
                  {menu}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-3xl text-primary"><Clock className="size-6" />Atividade recente</h2>
        {recent.length === 0 ? <p className="text-muted-foreground">As páginas que você abrir aparecerão aqui.</p> : (
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map(({ r, page }) => page && (
              <li key={r.pageId}>
                <Link to="/pagina/$id" params={{ id: page.id }} className="card-soft flex items-center gap-3 p-3 hover:bg-muted">
                  <FileText className="size-5 shrink-0 text-primary" />
                  <div className="min-w-0">
                    <div className="truncate font-medium">{page.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{state.notebooks.find((n) => n.id === page.notebookId)?.title} · {new Date(r.at).toLocaleString("pt-BR")}</div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Dialog open={!!renaming} onOpenChange={(o) => !o && setRenaming(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Renomear caderno</DialogTitle></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (renaming && renameVal.trim()) { updateNotebook(renaming.id, { title: renameVal.trim() }); toast.success("Caderno renomeado"); setRenaming(null); } }}>
            <label className="block text-sm">Nome<input autoFocus className="field mt-1" value={renameVal} onChange={(e) => setRenameVal(e.target.value)} /></label>
            <div className="flex justify-end gap-2"><button type="button" className="chip" onClick={() => setRenaming(null)}>Cancelar</button><button type="submit" className="chip chip-on">Salvar</button></div>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir “{deleting?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>O caderno e todas as suas páginas serão excluídos deste aparelho. Faça um backup antes, se quiser guardar.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (deleting) { deleteNotebook(deleting.id); toast.success("Caderno excluído"); } setDeleting(null); }}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
