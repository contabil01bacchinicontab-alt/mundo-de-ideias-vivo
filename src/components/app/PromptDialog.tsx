import { useEffect, useState, type ReactNode } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";

export function PromptDialog({ trigger, title, label, initial = "", confirm = "Salvar", onSubmit, children, description }: {
  trigger: ReactNode; title: string; label: string; initial?: string; confirm?: string; description?: string;
  onSubmit: (v: string) => void; children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState(initial);
  useEffect(() => { if (open) setV(initial); }, [open, initial]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); if (!v.trim()) return; onSubmit(v.trim()); setOpen(false); }} className="space-y-4">
          <label className="block text-sm">{label}
            <input autoFocus className="field mt-1" value={v} onChange={(e) => setV(e.target.value)} />
          </label>
          {children}
          <DialogFooter>
            <button type="button" className="chip" onClick={() => setOpen(false)}>Cancelar</button>
            <button type="submit" className="chip chip-on" disabled={!v.trim()}>{confirm}</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
