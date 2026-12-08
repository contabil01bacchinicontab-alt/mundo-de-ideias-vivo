import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, ChevronLeft, ChevronRight, FileDown, Plus } from "lucide-react";
import { LoadingGate, EmptyState } from "@/components/app/AppShell";
import { PageEditor } from "@/components/app/PageEditor";
import { PageView } from "@/components/app/PageView";
import { addPage, touchRecent, updatePage, useApp } from "@/lib/store";
import { exportNodesToPdf } from "@/lib/export";

export const Route = createFileRoute("/pagina/$id")({
  head: () => ({
    meta: [
      { title: "Editar página — Meu Mundo de Ideias" },
      { name: "description", content: "Escreva, desenhe e decore sua página." },
      { property: "og:title", content: "Editar página — Meu Mundo de Ideias" },
      { property: "og:description", content: "Escreva, desenhe e decore sua página." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => <LoadingGate><EditorRoute /></LoadingGate>,
});

function EditorRoute() {
  const { id } = Route.useParams();
  const page = useApp((s) => s.pages.find((p) => p.id === id));
  const siblings = useApp((s) => s.pages);
  const nb = useApp((s) => s.notebooks.find((n) => n.id === page?.notebookId));
  const navigate = useNavigate();
  const [exporting, setExporting] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => { if (page) touchRecent(page.id); }, [page?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!page || !nb) return <main className="mx-auto max-w-3xl p-6"><EmptyState title="Página não encontrada" text="Ela pode ter sido excluída." action={<Link to="/" className="chip chip-on">Voltar ao início</Link>} /></main>;

  const list = siblings.filter((p) => p.notebookId === nb.id).sort((a, b) => a.order - b.order);
  const idx = list.findIndex((p) => p.id === page.id);
  const prev = list[idx - 1];
  const next = list[idx + 1];

  const exportPdf = async () => {
    setExporting(true);
    await new Promise((r) => setTimeout(r, 80));
    try {
      const node = exportRef.current?.querySelector<HTMLElement>("[data-export-page]");
      await exportNodesToPdf(node ? [node] : [], `${nb.title} - ${page.title}`);
      toast.success("PDF da página gerado");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Não foi possível gerar o PDF"); }
    setExporting(false);
  };

  return (
    <div className="flex h-dvh flex-col">
      <header className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border bg-background px-3 py-2">
        <Link to="/caderno/$id" params={{ id: nb.id }} className="chip" aria-label={`Voltar para ${nb.title}`}><ArrowLeft className="size-4" /><span className="hidden sm:inline">{nb.title}</span></Link>
        <input aria-label="Nome da página" className="min-w-0 truncate rounded-lg bg-transparent px-2 py-1 text-center font-display text-2xl text-primary outline-hidden focus:bg-muted" value={page.title} onChange={(e) => updatePage(page.id, { title: e.target.value })} />
        <div className="flex items-center gap-1">
          <button type="button" className="chip" disabled={!prev} aria-label="Página anterior" onClick={() => prev && void navigate({ to: "/pagina/$id", params: { id: prev.id } })}><ChevronLeft className="size-4" /></button>
          <span className="text-sm text-muted-foreground">{idx + 1}/{list.length}</span>
          <button type="button" className="chip" disabled={!next} aria-label="Próxima página" onClick={() => next && void navigate({ to: "/pagina/$id", params: { id: next.id } })}><ChevronRight className="size-4" /></button>
          <button type="button" className="chip" aria-label="Nova página" onClick={() => { const p = addPage(nb.id, page.sectionId, undefined, { paper: page.paper }); toast.success("Página criada"); void navigate({ to: "/pagina/$id", params: { id: p.id } }); }}><Plus className="size-4" /></button>
          <button type="button" className="chip" disabled={exporting} onClick={() => void exportPdf()}><FileDown className="size-4" /><span className="hidden md:inline">{exporting ? "Gerando…" : "PDF"}</span></button>
        </div>
      </header>
      <div className="min-h-0 flex-1"><PageEditor key={page.id} page={page} /></div>
      {exporting && <div ref={exportRef} aria-hidden className="pointer-events-none fixed top-0 left-[-10000px]"><div data-export-page><PageView page={page} /></div></div>}
    </div>
  );
}
