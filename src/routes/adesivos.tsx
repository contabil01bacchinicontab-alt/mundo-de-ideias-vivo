import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/app/AppShell";
import { STICKERS, StickerSvg } from "@/components/app/stickers";

export const Route = createFileRoute("/adesivos")({
  head: () => ({
    meta: [
      { title: "Biblioteca de adesivos — Meu Mundo de Ideias" },
      { name: "description", content: "Adesivos originais para decorar suas páginas." },
      { property: "og:title", content: "Biblioteca de adesivos" },
      { property: "og:description", content: "Adesivos originais para decorar suas páginas." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Stickers,
});

function Stickers() {
  const cats = [...new Set(STICKERS.map((s) => s.cat))];
  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
        <div>
          <h1 className="font-display text-4xl text-primary">Biblioteca de adesivos</h1>
          <p className="text-muted-foreground">Todos os adesivos são desenhos originais. Para usar, abra uma página e toque em “Adesivos” na barra inferior.</p>
        </div>
        {cats.map((c) => (
          <section key={c} className="card-soft p-4">
            <h2 className="mb-3 font-semibold">{c}</h2>
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-8">
              {STICKERS.filter((s) => s.cat === c).map((s) => (
                <li key={s.id} className="flex flex-col items-center gap-1 rounded-xl bg-muted p-3">
                  <StickerSvg id={s.id} className="size-16" /><span className="text-xs">{s.name}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </div>
  );
}
