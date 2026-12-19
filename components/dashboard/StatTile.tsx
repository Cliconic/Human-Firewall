import type { ReactNode } from "react";

export function StatTile({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="bg-obsidian p-5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-2 font-mono text-3xl tracking-tight text-cream font-feature-tnum">{value}</dd>
      {hint && <dd className="mt-1 text-xs leading-snug text-faint">{hint}</dd>}
    </div>
  );
}
