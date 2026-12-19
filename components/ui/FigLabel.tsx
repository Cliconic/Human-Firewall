import { cn } from "./cn";

/** Small monospaced technical label, e.g. "FIG. 02 — HUMAN DECISION BOUNDARY". */
export function FigLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint", className)}>{children}</p>
  );
}
