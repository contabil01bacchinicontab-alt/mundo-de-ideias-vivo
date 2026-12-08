import type { Page, PageElement, PaperType } from "./types";
import { uid } from "./store";

export interface Template { id: string; name: string; description: string; paper: PaperType; build: () => PageElement[] }

let z = 0;
const el = (p: Partial<PageElement> & Pick<PageElement, "type" | "x" | "y" | "w" | "h">): PageElement => ({ id: uid(), rot: 0, z: ++z, ...p });
const title = (t: string, color = "#6b4fa8") => el({ type: "text", x: 60, y: 30, w: 674, h: 60, text: t, fontSize: 34, textColor: color, font: "'Dancing Script', cursive" });
const list = (x: number, y: number, w: number, items: string[], h?: number) =>
  el({ type: "checklist", x, y, w, h: h ?? 40 + items.length * 36, items: items.map((t) => ({ id: uid(), text: t, done: false })), fontSize: 18 });
const post = (x: number, y: number, text: string, color = "#fff3a8", w = 220, h = 180) => el({ type: "postit", x, y, w, h, text, color, fontSize: 18, rot: -2 });
const frame = (x: number, y: number, w: number, h: number, text: string, color = "#f6f0ff") => el({ type: "frame", x, y, w, h, text, color, borderStyle: "dashed", fontSize: 18 });
const sticker = (x: number, y: number, s: string, size = 80) => el({ type: "sticker", x, y, w: size, h: size, sticker: s });

export const TEMPLATES: Template[] = [
  { id: "diario", name: "Diário", description: "Humor, destaques e anotações do dia", paper: "pautada",
    build: () => [title("Meu dia"), sticker(680, 20, "sol"), frame(60, 110, 320, 140, "Como me sinto hoje:"), frame(410, 110, 320, 140, "Destaque do dia:"), post(520, 860, "Lembrete ✿", "#ffd6e7")] },
  { id: "semanal", name: "Semanal", description: "Planner com os 7 dias e notas", paper: "planner",
    build: () => [title("Minha semana"), sticker(690, 20, "estrela", 70)] },
  { id: "mensal", name: "Mensal", description: "Calendário do mês e metas", paper: "quadriculada",
    build: () => {
      const els: PageElement[] = [title("Meu mês")];
      const days = ["D", "S", "T", "Q", "Q", "S", "S"];
      days.forEach((d, i) => els.push(el({ type: "text", x: 60 + i * 96, y: 110, w: 90, h: 36, text: d, fontSize: 20, textColor: "#8d6fd6" })));
      for (let i = 0; i < 35; i++) els.push(frame(60 + (i % 7) * 96, 150 + Math.floor(i / 7) * 100, 90, 94, String(i < 31 ? i + 1 : ""), "#ffffff"));
      els.push(list(60, 680, 330, ["Meta 1", "Meta 2", "Meta 3"]), post(450, 690, "Notas do mês", "#e6dcff", 280, 200));
      return els;
    } },
  { id: "financeiro", name: "Financeiro", description: "Entradas, saídas e economia", paper: "quadriculada",
    build: () => [title("Controle financeiro"), sticker(690, 20, "moeda", 70), frame(60, 110, 320, 380, "Entradas\n\n"), frame(410, 110, 320, 380, "Saídas\n\n", "#fff0f5"), frame(60, 520, 670, 160, "Total do mês:\nEconomia:", "#effbf2"), list(60, 710, 670, ["Pagar contas fixas", "Guardar para a reserva", "Revisar gastos"])] },
  { id: "estudos", name: "Estudos", description: "Método Cornell para revisar matérias", paper: "cornell",
    build: () => [el({ type: "text", x: 20, y: 20, w: 600, h: 50, text: "Matéria:", fontSize: 26, textColor: "#6b4fa8" }), sticker(700, 10, "livro", 70)] },
  { id: "devocional", name: "Devocional", description: "Leitura, reflexão e oração", paper: "pautada",
    build: () => [title("Momento devocional"), sticker(690, 20, "pomba", 70), frame(60, 110, 670, 120, "Leitura de hoje:"), frame(60, 250, 670, 220, "O que aprendi:", "#fff7fb"), frame(60, 490, 670, 220, "Oração:", "#f3fbff"), post(60, 740, "Sou grata por…", "#fff3a8", 300, 180)] },
  { id: "gratidao", name: "Gratidão", description: "Três coisas boas por dia", paper: "pontilhada",
    build: () => [title("Diário de gratidão"), sticker(680, 20, "coracao"), list(60, 120, 670, ["Hoje sou grata por…", "Algo que me fez sorrir…", "Uma pessoa especial…"], 200), post(80, 380, "✿", "#ffd6e7"), post(320, 400, "✿", "#e6dcff"), post(560, 380, "✿", "#d8f5e1")] },
  { id: "metas", name: "Metas", description: "Objetivos, passos e prazos", paper: "pontilhada",
    build: () => [title("Minhas metas"), sticker(690, 20, "alvo", 70), frame(60, 110, 670, 120, "Grande objetivo:"), list(60, 260, 320, ["Passo 1", "Passo 2", "Passo 3", "Passo 4"]), frame(410, 260, 320, 200, "Prazo:\nRecompensa:", "#fff7fb")] },
  { id: "habitos", name: "Hábitos", description: "Acompanhe hábitos da semana", paper: "quadriculada",
    build: () => {
      const els: PageElement[] = [title("Rastreador de hábitos"), sticker(690, 20, "check", 70)];
      const habits = ["Beber água", "Ler", "Exercício", "Dormir cedo", "Meditar"];
      habits.forEach((h, i) => {
        els.push(el({ type: "text", x: 60, y: 140 + i * 70, w: 200, h: 40, text: h, fontSize: 20 }));
        for (let d = 0; d < 7; d++) els.push(frame(270 + d * 66, 130 + i * 70, 56, 56, "", "#ffffff"));
      });
      return els;
    } },
  { id: "rotina", name: "Rotina", description: "Manhã, tarde e noite", paper: "lisa",
    build: () => [title("Minha rotina"), sticker(690, 20, "xicara", 70), list(60, 120, 670, ["Acordar", "Café da manhã", "Organizar o dia"], 170), list(60, 320, 670, ["Almoço", "Tarefas da tarde"], 140), list(60, 490, 670, ["Jantar", "Preparar o amanhã", "Descansar"], 170)] },
];

export function applyTemplate(t: Template): Pick<Page, "paper" | "elements"> {
  return { paper: t.paper, elements: t.build() };
}
