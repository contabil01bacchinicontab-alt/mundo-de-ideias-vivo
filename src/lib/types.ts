export type PaperType =
  | "lisa" | "pautada" | "quadriculada" | "pontilhada" | "cornell"
  | "checklist" | "musical" | "planner" | "fichario";

export type Binding = "nenhuma" | "espiral" | "furos";
export type DecorArea = "header" | "footer" | "canto-se" | "canto-sd" | "canto-ie" | "canto-id" | "borda";
/** Arte de decoração: id de adesivo, "user:<id>" (imagem da usuária) ou "slot" (espaço vazio para figurinha). */
export type DecorArt = string;

export type ElementType = "text" | "postit" | "checklist" | "frame" | "image" | "sticker";

export interface CheckItem { id: string; text: string; done: boolean }

export interface PageElement {
  id: string;
  type: ElementType;
  x: number; y: number; w: number; h: number; rot: number; z: number;
  text?: string;
  color?: string;      // fundo (post-it, moldura)
  textColor?: string;
  font?: string;
  fontSize?: number;
  items?: CheckItem[];
  src?: string;        // imagem (dataURL)
  sticker?: string;    // id do adesivo
  borderStyle?: "solid" | "dashed" | "dotted" | "double";
  opacity?: number;
  /** Privado: pode ser ocultado ao compartilhar. */
  private?: boolean;
}

export interface Stroke {
  id: string;
  tool: "pen" | "highlighter";
  color: string;
  size: number;
  points: number[]; // x,y,x,y...
}

export interface Page {
  id: string;
  notebookId: string;
  sectionId: string | null;
  title: string;
  order: number;
  paper: PaperType;
  paperColor: string;
  lineColor: string;
  elements: PageElement[];
  strokes: Stroke[];
  /** Folha da biblioteca (decoração, encadernação, margem). Páginas antigas não têm. */
  sheetId?: string;
  binding?: Binding;
  decorOverrides?: Partial<Record<DecorArea, DecorArt>>;
  createdAt: number;
  updatedAt: number;
}

export interface Section { id: string; name: string; color: string; order: number }

export interface Cover {
  color: string;
  pattern: "liso" | "bolinhas" | "listras" | "xadrez" | "estrelas";
  sticker?: string;
  image?: string;
  titleColor: string;
}

export interface Notebook {
  id: string;
  title: string;
  cover: Cover;
  sections: Section[];
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface UserArt { id: string; name: string; data: string }

export interface CustomFont { id: string; name: string; data: string }

export interface Settings {
  theme: "lavanda" | "rosa" | "menta" | "pessego";
  dark: boolean;
  view: "grade" | "lista";
  stylusOnly: boolean;
}

export interface AppState {
  version: 1;
  notebooks: Notebook[];
  pages: Page[];
  fonts: CustomFont[];
  userArt: UserArt[];
  settings: Settings;
  recent: { pageId: string; at: number }[];
}

export const PAGE_W = 794;
export const PAGE_H = 1123;
