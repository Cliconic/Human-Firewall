"use client";

import { useId, useMemo, useState } from "react";
import { normalPdf, theoreticalRates } from "@/lib/scoring";
import { cn } from "@/components/ui/cn";

/**
 * Interactive equal-variance Gaussian Signal Detection Theory model.
 * HYPOTHETICAL: illustrates the mathematics; it is not measured human data.
 *   legitimate evidence ~ N(0,1), fraudulent evidence ~ N(d′,1); flag if evidence > threshold.
 */
export function SdtExplorer({
  initialDPrime = 1.5,
  initialThreshold = 0.75,
  showDPrime = true,
  presets = false,
  tone = "dark",
}: {
  initialDPrime?: number;
  initialThreshold?: number;
  showDPrime?: boolean;
  presets?: boolean;
  tone?: "dark" | "paper";
}) {
  const [dPrime, setDPrime] = useState(initialDPrime);
  const [threshold, setThreshold] = useState(initialThreshold);
  const ids = { d: useId(), t: useId() };
  const hatchId = `hatch-${useId().replace(/:/g, "")}`;
  const rates = theoreticalRates(dPrime, threshold);

  const W = 640;
  const H = 260;
  const xMin = -3.5;
  const xMax = 6.5;
  const sx = (x: number) => ((x - xMin) / (xMax - xMin)) * W;
  const peak = normalPdf(0);
  const sy = (y: number) => H - 24 - (y / peak) * (H - 54);

  const paths = useMemo(() => {
    const pts = (mu: number, from = xMin, to = xMax) => {
      const out: string[] = [];
      const steps = 120;
      for (let i = 0; i <= steps; i++) {
        const x = from + ((to - from) * i) / steps;
        out.push(`${sx(x).toFixed(1)},${sy(normalPdf(x - mu)).toFixed(1)}`);
      }
      return out;
    };
    const curve = (mu: number) => `M${pts(mu).join(" L")}`;
    const area = (mu: number) => {
      const t = Math.min(Math.max(threshold, xMin), xMax);
      const p = pts(mu, t, xMax);
      return `M${sx(t)},${sy(0)} L${p.join(" L")} L${sx(xMax)},${sy(0)} Z`;
    };
    return { legit: curve(0), fraud: curve(dPrime), hitArea: area(dPrime), faArea: area(0) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dPrime, threshold]);

  const dark = tone === "dark";
  const legitColor = dark ? "#f3f0e7" : "#15171a";
  const label = dark ? "text-muted" : "text-ink-soft";

  const pct = (v: number) => `${Math.round(v * 100)}%`;
  const stats = [
    { name: "Hit rate", value: pct(rates.hitRate), hint: "Fraudulent messages flagged" },
    { name: "False alarm rate", value: pct(rates.falseAlarmRate), hint: "Legitimate messages flagged" },
    { name: "Balanced accuracy", value: pct(rates.balancedAccuracy), hint: "Average of both kinds of correct answer" },
    { name: "Criterion c", value: rates.criterion.toFixed(2), hint: rates.criterion < -0.05 ? "Leans toward flagging" : rates.criterion > 0.05 ? "Leans toward trusting" : "Neutral" },
  ];

  return (
    <div className={cn("w-full", dark ? "text-cream" : "text-ink")}>
      <figure>
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label={`Two overlapping bell curves. Discrimination d-prime ${dPrime.toFixed(2)}, threshold ${threshold.toFixed(2)}. Hit rate ${pct(rates.hitRate)}, false alarm rate ${pct(rates.falseAlarmRate)}.`}>
          <defs>
            <pattern id={hatchId} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke={legitColor} strokeWidth="1.5" strokeOpacity="0.5" />
            </pattern>
          </defs>
          <line x1={0} x2={W} y1={sy(0)} y2={sy(0)} stroke={legitColor} strokeOpacity={0.25} />
          <path d={paths.hitArea} fill="#ff6333" fillOpacity={0.28} />
          <path d={paths.faArea} fill={`url(#${hatchId})`} />
          <path d={paths.legit} fill="none" stroke={legitColor} strokeWidth={2} />
          <path d={paths.fraud} fill="none" stroke="#ff6333" strokeWidth={2} />
          <line x1={sx(threshold)} x2={sx(threshold)} y1={18} y2={sy(0)} stroke={dark ? "#a3ffbf" : "#11663a"} strokeWidth={1.5} strokeDasharray="4 3" />
          <text x={sx(threshold) + 6} y={28} fontSize={11} fontFamily="var(--font-mono)" fill={dark ? "#a3ffbf" : "#11663a"}>
            threshold
          </text>
          <text x={sx(0)} y={sy(peak) - 8} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono)" fill={legitColor} fillOpacity={0.8}>
            legitimate
          </text>
          <text x={sx(dPrime)} y={sy(peak) - 8} textAnchor="middle" fontSize={11} fontFamily="var(--font-mono)" fill="#ff6333">
            fraudulent
          </text>
          <text x={W - 4} y={H - 6} textAnchor="end" fontSize={10} fontFamily="var(--font-mono)" fill={legitColor} fillOpacity={0.5}>
            perceived evidence of deception →
          </text>
        </svg>
        <figcaption className={cn("mt-1 font-mono text-[0.68rem] uppercase tracking-[0.12em]", label)}>
          Hypothetical model · equal-variance Gaussian SDT · not measured human data
        </figcaption>
      </figure>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        {showDPrime && (
          <div>
            <label htmlFor={ids.d} className="flex justify-between text-sm">
              <span>Discrimination ability (d′)</span>
              <span className="font-mono font-feature-tnum">{dPrime.toFixed(2)}</span>
            </label>
            <input id={ids.d} type="range" min={0} max={4} step={0.05} value={dPrime} onChange={(e) => setDPrime(Number(e.target.value))} className="mt-2 w-full accent-[#ff6333]" />
            <p className={cn("mt-1 text-xs", label)}>Moves the curves apart. Learning to read cues raises d′.</p>
          </div>
        )}
        <div className={showDPrime ? "" : "sm:col-span-2"}>
          <label htmlFor={ids.t} className="flex justify-between text-sm">
            <span>Decision threshold</span>
            <span className="font-mono font-feature-tnum">{threshold.toFixed(2)}</span>
          </label>
          <input id={ids.t} type="range" min={-2.5} max={5} step={0.05} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="mt-2 w-full accent-[#a3ffbf]" />
          <p className={cn("mt-1 text-xs", label)}>Slide left to flag more messages. This trades misses for false alarms — it doesn&apos;t improve discrimination.</p>
        </div>
      </div>

      {presets && (
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { name: "Trust everything", t: 5 },
            { name: "Balanced", t: dPrime / 2 },
            { name: "Flag everything", t: -2.5 },
          ].map((p) => (
            <button
              key={p.name}
              type="button"
              onClick={() => setThreshold(p.t)}
              className={cn("rounded-full border px-3 py-1.5 text-xs transition-colors", dark ? "border-line-strong hover:bg-white/5" : "border-line-paper hover:bg-black/5")}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      <dl className={cn("mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-lg border sm:grid-cols-4", dark ? "border-line bg-line" : "border-line-paper bg-line-paper")} aria-live="polite">
        {stats.map((s) => (
          <div key={s.name} className={cn("p-4", dark ? "bg-obsidian" : "bg-paper")}>
            <dt className={cn("text-xs", label)}>{s.name}</dt>
            <dd className="mt-1 font-mono text-2xl font-feature-tnum">{s.value}</dd>
            <dd className={cn("mt-1 text-[0.7rem] leading-snug", label)}>{s.hint}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
