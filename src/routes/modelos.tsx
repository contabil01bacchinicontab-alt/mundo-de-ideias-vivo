import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { AppHeader, LoadingGate } from "@/components/app/AppShell";
import { PageThumb } from "@/components/app/PageView";
import { TEMPLATES } from "@/lib/templates";
import { addPage, createNotebook, useApp } from "@/lib/store";
import type { Page } from "@/lib/types";

export const Route = createFileRoute("/modelos")({
  head: () => ({
    meta: [
      { title: "Modelos — Meu Mundo de Ideias" },
      { name: "description", content: "Modelos prontos: diário, semanal, mensal, financeiro, estudos e mais." },
      { property: "og:title", content: "Modelos de página" },
      { property: "og:description", content: "Modelos prontos para o seu caderno digital." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <div className="min-h-screen"><AppHeader /><LoadingGate><Templates /></LoadingGate></div>,
});

function Templates() {
  const notebooks = useApp((s) => s.notebooks);
  const [target, setTarget] = useState<string>("");
  const navigate = useNavigate();
  const use = (t: (typeof TEMPLATES)[number]) => {
    const nbId = target || notebooks[0]?.id || createNotebook("Meu caderno").id;
    const p = addPage(nbId, null, t.name, { paper: t.paper, elements: t.build() });
    toast.success(`Página “${t.name}” criada`);
    void navigate({ to: "/pagina/$id", params: { id: p.id } });
  };
  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <div className="grid gap-3 sm:flex sm:items-end">
        <div className="sm:mr-auto"><h1 className="font-display text-4xl text-primary">Modelos</h1><p className="text-muted-foreground">Escolha um modelo para criar uma nova página.</p></div>
        <label className="text-sm">Adicionar no caderno
          <select className="field mt-1" value={target || notebooks[0]?.id || ""} onChange={(e) => setTarget(e.target.value)}>
            {notebooks.length === 0 && <option value="">Um caderno novo será criado</option>}
            {notebooks.map((n) => <option key={n.id} value={n.id}>{n.title}</option>)}
          </select>
        </label>
      </div>
      <ul className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
        {TEMPLATES.map((t) => {
          const preview: Page = { id: t.id, notebookId: "", sectionId: null, title: t.name, order: 0, paper: t.paper, paperColor: "#ffffff", lineColor: "#c9bfe6", elements: t.build(), strokes: [], createdAt: 0, updatedAt: 0 };
          return (
            <li key={t.id} className="card-soft flex flex-col items-center gap-2 p-3">
              <PageThumb page={preview} width={150} />
              <div className="text-center"><div className="font-semibold">{t.name}</div><div className="text-xs text-muted-foreground">{t.description}</div></div>
              <button type="button" className="chip chip-on" onClick={() => use(t)}>Usar modelo</button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
