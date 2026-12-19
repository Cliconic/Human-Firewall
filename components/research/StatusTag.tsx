import { cn } from "@/components/ui/cn";

export type ResearchStatus = "established" | "proposed" | "planned" | "illustrative" | "future";

const META: Record<ResearchStatus, { label: string; cls: string }> = {
  established: { label: "Established concept", cls: "border-ink text-ink" },
  proposed: { label: "Proposed question", cls: "border-signal bg-signal text-obsidian" },
  planned: { label: "Planned experiment", cls: "border-ink-soft text-ink-soft border-dashed" },
  illustrative: { label: "Illustrative model", cls: "border-verified bg-verified text-obsidian" },
  future: { label: "Future study · requires approval", cls: "border-ink-soft text-ink-soft border-dotted" },
};

export function StatusTag({ status, className }: { status: ResearchStatus; className?: string }) {
  const m = META[status];
  return <span className={cn("inline-block rounded-full border px-2.5 py-0.5 font-mono text-[0.62rem] uppercase tracking-[0.12em]", m.cls, className)}>{m.label}</span>;
}
