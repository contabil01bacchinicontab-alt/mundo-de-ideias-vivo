import type { PageElement } from "@/lib/types";
import { StickerSvg } from "./stickers";

interface Props {
  el: PageElement;
  editing?: boolean;
  onText?: (t: string) => void;
  onToggleItem?: (id: string) => void;
  onItemText?: (id: string, t: string) => void;
}

/** Conteúdo visual de um elemento (sem controles de seleção). */
export function ElementView({ el, editing, onText, onToggleItem, onItemText }: Props) {
  const style: React.CSSProperties = {
    fontFamily: el.font ?? "inherit",
    fontSize: el.fontSize ?? 18,
    color: el.textColor ?? "#3b2a5c",
    opacity: el.opacity ?? 1,
  };
  const textArea = (cls: string) =>
    editing ? (
      <textarea
        autoFocus
        aria-label="Texto do elemento"
        className={`h-full w-full resize-none bg-transparent outline-hidden ${cls}`}
        style={style}
        value={el.text ?? ""}
        onChange={(e) => onText?.(e.target.value)}
        onPointerDown={(e) => e.stopPropagation()}
      />
    ) : (
      <div className={`h-full w-full whitespace-pre-wrap break-words ${cls}`} style={style}>{el.text}</div>
    );

  switch (el.type) {
    case "text":
      return textArea("p-1 leading-snug");
    case "postit":
      return (
        <div className="h-full w-full rounded-md p-3 shadow-[0_6px_14px_-6px_rgba(60,30,90,0.35)]" style={{ background: el.color ?? "#fff3a8" }}>
          {textArea("leading-snug")}
        </div>
      );
    case "frame":
      return (
        <div className="h-full w-full rounded-2xl p-3" style={{ background: el.color ?? "#f6f0ff", border: `2px ${el.borderStyle ?? "dashed"} #b9a3ec` }}>
          {textArea("leading-snug")}
        </div>
      );
    case "checklist":
      return (
        <div className="h-full w-full overflow-hidden rounded-xl bg-white/60 p-2" style={style}>
          {(el.items ?? []).map((it) => (
            <div key={it.id} className="flex items-center gap-2 py-1">
              <button
                type="button"
                aria-label={it.done ? "Desmarcar item" : "Marcar item"}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => onToggleItem?.(it.id)}
                className="grid size-6 shrink-0 place-items-center rounded-md border-2"
                style={{ borderColor: "#a58be6", background: it.done ? "#cdb8ff" : "transparent" }}
              >{it.done ? "✓" : ""}</button>
              {editing ? (
                <input aria-label="Texto do item" value={it.text} onPointerDown={(e) => e.stopPropagation()} onChange={(e) => onItemText?.(it.id, e.target.value)} className="min-w-0 flex-1 bg-transparent outline-hidden" style={style} />
              ) : (
                <span className={it.done ? "line-through opacity-60" : ""}>{it.text}</span>
              )}
            </div>
          ))}
        </div>
      );
    case "image":
      return el.src ? <img src={el.src} alt="Imagem da página" draggable={false} className="h-full w-full rounded-lg object-cover" style={{ opacity: el.opacity ?? 1 }} /> : null;
    case "sticker":
      return <StickerSvg id={el.sticker ?? ""} className="h-full w-full" />;
  }
}
