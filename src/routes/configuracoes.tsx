import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { toast } from "sonner";
import { Download, Upload, Trash2, CloudOff, Type } from "lucide-react";
import { AppHeader, LoadingGate } from "@/components/app/AppShell";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { Switch } from "@/components/ui/switch";
import { addFont, getState, mergeBackup, removeFont, updateSettings, useApp } from "@/lib/store";
import { downloadBackup } from "@/lib/export";
import type { Settings } from "@/lib/types";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — Meu Mundo de Ideias" },
      { name: "description", content: "Tema, modo escuro, fontes próprias e backup." },
      { property: "og:title", content: "Configurações" },
      { property: "og:description", content: "Tema, modo escuro, fontes próprias e backup." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => <div className="min-h-screen"><AppHeader /><LoadingGate><SettingsPage /></LoadingGate></div>,
});

const THEMES: { id: Settings["theme"]; name: string; color: string }[] = [
  { id: "lavanda", name: "Lavanda", color: "#9b7fe0" },
  { id: "rosa", name: "Rosa pastel", color: "#e584ab" },
  { id: "menta", name: "Menta", color: "#4fa894" },
  { id: "pessego", name: "Pêssego", color: "#e09062" },
];

function SettingsPage() {
  const settings = useApp((s) => s.settings);
  const fonts = useApp((s) => s.fonts);
  const backupRef = useRef<HTMLInputElement>(null);
  const fontRef = useRef<HTMLInputElement>(null);

  const onBackup = async (f: File | undefined) => {
    if (!f) return;
    try {
      const res = mergeBackup(JSON.parse(await f.text()));
      toast.success(`Backup restaurado: ${res.notebooks} cadernos e ${res.pages} páginas`);
    } catch (e) { toast.error(e instanceof Error ? `Não foi possível restaurar: ${e.message}` : "Arquivo inválido"); }
    if (backupRef.current) backupRef.current.value = "";
  };
  const onFont = (f: File | undefined) => {
    if (!f) return;
    if (!/\.(ttf|otf|woff2?)$/i.test(f.name)) { toast.error("Envie um arquivo .ttf, .otf, .woff ou .woff2"); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const name = f.name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N} _-]/gu, "");
      addFont(name, String(reader.result));
      toast.success(`Fonte “${name}” adicionada`);
    };
    reader.onerror = () => toast.error("Não foi possível ler a fonte");
    reader.readAsDataURL(f);
    if (fontRef.current) fontRef.current.value = "";
  };

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <h1 className="font-display text-4xl text-primary">Configurações</h1>

      <section className="card-soft space-y-4 p-5">
        <h2 className="font-semibold">Aparência</h2>
        <div className="flex flex-wrap gap-2">
          {THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={settings.theme === t.id} onClick={() => updateSettings({ theme: t.id })} className={`chip ${settings.theme === t.id ? "chip-on" : ""}`}>
              <span className="size-4 rounded-full" style={{ background: t.color }} />{t.name}
            </button>
          ))}
        </div>
        <label className="flex items-center justify-between gap-3"><span>Modo escuro</span><Switch checked={settings.dark} onCheckedChange={(v) => updateSettings({ dark: v })} aria-label="Modo escuro" /></label>
        <label className="flex items-center justify-between gap-3"><span>Desenhar só com caneta stylus (o dedo rola a página)</span><Switch checked={settings.stylusOnly} onCheckedChange={(v) => updateSettings({ stylusOnly: v })} aria-label="Desenhar só com stylus" /></label>
      </section>

      <section className="card-soft space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Type className="size-4" />Minhas fontes</h2>
        <p className="text-sm text-muted-foreground">Envie fontes (.ttf, .otf, .woff). Elas aparecem em “Fontes” no editor.</p>
        {fonts.length === 0 ? <p className="text-sm text-muted-foreground">Nenhuma fonte enviada.</p> : (
          <ul className="space-y-2">
            {fonts.map((f) => (
              <li key={f.id} className="flex items-center justify-between rounded-xl bg-muted px-3 py-2">
                <span style={{ fontFamily: `'${f.name}'` }} className="text-lg">{f.name}</span>
                <ConfirmButton ariaLabel={`Remover fonte ${f.name}`} className="chip" title={`Remover a fonte “${f.name}”?`} description="Textos que usam esta fonte passarão a usar a fonte padrão." confirmLabel="Remover" onConfirm={() => { removeFont(f.id); toast.success("Fonte removida"); }}>
                  <Trash2 className="size-4" />
                </ConfirmButton>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="chip chip-on" onClick={() => fontRef.current?.click()}><Upload className="size-4" />Enviar fonte</button>
        <input ref={fontRef} type="file" accept=".ttf,.otf,.woff,.woff2" className="hidden" aria-label="Arquivo de fonte" onChange={(e) => onFont(e.target.files?.[0])} />
      </section>

      <section className="card-soft space-y-3 p-5">
        <h2 className="font-semibold">Backup</h2>
        <p className="text-sm text-muted-foreground">Baixe um arquivo com todos os seus cadernos. Ao restaurar, os cadernos do arquivo são somados aos atuais — nada é apagado.</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="chip chip-on" onClick={() => { downloadBackup(getState()); toast.success("Backup baixado"); }}><Download className="size-4" />Baixar backup (JSON)</button>
          <button type="button" className="chip" onClick={() => backupRef.current?.click()}><Upload className="size-4" />Restaurar backup</button>
          <input ref={backupRef} type="file" accept="application/json,.json" className="hidden" aria-label="Arquivo de backup" onChange={(e) => void onBackup(e.target.files?.[0])} />
        </div>
      </section>

      <section className="card-soft space-y-2 p-5">
        <h2 className="flex items-center gap-2 font-semibold"><CloudOff className="size-4" />Sincronização entre aparelhos</h2>
        <p className="text-sm">Status: <strong>modo local</strong>. Seus cadernos estão salvos apenas neste aparelho e navegador.</p>
        <p className="text-sm text-muted-foreground">A conta pessoal e a sincronização na nuvem ainda não foram ativadas. Até lá, use o backup acima para levar seus cadernos a outro aparelho.</p>
      </section>
    </main>
  );
}
