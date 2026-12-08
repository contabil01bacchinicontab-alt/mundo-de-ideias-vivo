import { useEffect, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { BookHeart, Sticker, LayoutTemplate, Settings as Cog, Moon, Sun } from "lucide-react";
import { loadState, useApp, useLoaded, updateSettings, flushSave } from "@/lib/store";

/** Carrega os dados locais, aplica tema/modo escuro e registra fontes enviadas. */
export function AppBoot({ children }: { children: ReactNode }) {
  const settings = useApp((s) => s.settings);
  const fonts = useApp((s) => s.fonts);
  useEffect(() => { void loadState(); }, []);
  useEffect(() => {
    const root = document.documentElement;
    root.dataset["theme"] = settings.theme;
    root.classList.toggle("dark", settings.dark);
  }, [settings.theme, settings.dark]);
  useEffect(() => {
    fonts.forEach((f) => {
      if ([...document.fonts].some((ff) => ff.family.replace(/['"]/g, "") === f.name)) return;
      const face = new FontFace(f.name, `url(${f.data})`);
      face.load().then((ff) => document.fonts.add(ff)).catch(() => undefined);
    });
  }, [fonts]);
  useEffect(() => {
    const h = () => { void flushSave(); };
    window.addEventListener("pagehide", h);
    return () => window.removeEventListener("pagehide", h);
  }, []);
  return <>{children}</>;
}

export function AppHeader({ children }: { children?: ReactNode }) {
  const dark = useApp((s) => s.settings.dark);
  const nav = "flex items-center gap-1.5 rounded-full px-3 py-2 text-sm text-muted-foreground hover:bg-muted";
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2">
        <Link to="/" className="mr-auto flex min-w-0 items-center gap-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground"><BookHeart className="size-5" /></span>
          <span className="truncate font-display text-2xl text-primary">Meu Mundo de Ideias</span>
        </Link>
        {children}
        <nav className="flex items-center" aria-label="Principal">
          <Link to="/adesivos" className={nav} activeProps={{ className: "bg-muted text-foreground" }}><Sticker className="size-4" /><span className="hidden md:inline">Adesivos</span></Link>
          <Link to="/modelos" className={nav} activeProps={{ className: "bg-muted text-foreground" }}><LayoutTemplate className="size-4" /><span className="hidden md:inline">Modelos</span></Link>
          <Link to="/configuracoes" className={nav} activeProps={{ className: "bg-muted text-foreground" }}><Cog className="size-4" /><span className="hidden md:inline">Configurações</span></Link>
          <button type="button" className={nav} onClick={() => updateSettings({ dark: !dark })} aria-label={dark ? "Ativar modo claro" : "Ativar modo escuro"}>
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </nav>
      </div>
    </header>
  );
}

export function LoadingGate({ children }: { children: ReactNode }) {
  const loaded = useLoaded();
  if (!loaded) return <div className="grid min-h-[50vh] place-items-center text-muted-foreground" role="status">Abrindo seus cadernos…</div>;
  return <>{children}</>;
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card-soft flex flex-col items-center gap-3 p-10 text-center">
      <div className="font-display text-3xl text-primary">{title}</div>
      <p className="max-w-md text-muted-foreground">{text}</p>
      {action}
    </div>
  );
}
