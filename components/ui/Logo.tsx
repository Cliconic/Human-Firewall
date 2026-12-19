import { cn } from "./cn";

/**
 * HumanFirewall mark: a wall of digital cells (the firewall) in which one cell
 * is the human — a deliberate, lighter brick in the defensive layer.
 */
export function LogoMark({ className, title = "HumanFirewall" }: { className?: string; title?: string }) {
  const rows = [
    [0, 1, 2],
    [0.5, 1.5, 2.5],
    [0, 1, 2],
  ];
  return (
    <svg viewBox="0 0 37 26" className={cn("h-6 w-auto", className)} role="img" aria-label={title}>
      {rows.map((cols, r) =>
        cols.map((c, i) => {
          const human = r === 1 && i === 1;
          return (
            <rect
              key={`${r}-${i}`}
              x={c * 10.5 + 1}
              y={r * 8.5 + 1}
              width={9}
              height={6.5}
              rx={1.2}
              fill={human ? "var(--paper)" : "var(--signal)"}
              opacity={human ? 1 : r === 1 ? 0.95 : 0.85}
            />
          );
        }),
      )}
    </svg>
  );
}

export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "paper" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("text-[1.05rem] font-semibold tracking-[-0.02em]", tone === "dark" ? "text-cream" : "text-ink")}>
        humanfirewall
      </span>
    </span>
  );
}
