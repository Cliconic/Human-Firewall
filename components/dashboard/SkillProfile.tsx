"use client";

import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";
import type { SkillPerformance } from "@/lib/types";
import { SKILL_LABELS, SKILL_STATUS_LABELS, getSkillStatus } from "@/lib/learning/skills";
import { cn } from "@/components/ui/cn";
import { pct } from "./format";

const STATUS_COLOR: Record<string, string> = {
  unassessed: "text-faint",
  emerging: "text-muted",
  "needs-practice": "text-signal",
  developing: "text-cream",
  strong: "text-verified",
};

/**
 * Skill profile: radar chart plus an equivalent accessible table.
 * Unassessed skills are plotted at 0 but labelled explicitly. They are NOT low scores.
 */
export function SkillProfile({ skills }: { skills: SkillPerformance[] }) {
  const data = skills.map((s) => {
    const status = getSkillStatus(s);
    return {
      skill: SKILL_LABELS[s.skillId].short + (status === "unassessed" ? " (not yet)" : ""),
      value: status === "unassessed" ? 0 : Math.round(s.proficiency * 100),
    };
  });

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <figure aria-hidden="true" className="min-h-[320px]">
        <ResponsiveContainer width="100%" height={320}>
          <RadarChart data={data} outerRadius="72%">
            <PolarGrid stroke="rgba(243,240,231,0.12)" />
            <PolarAngleAxis dataKey="skill" tick={{ fill: "#a6a59f", fontSize: 11 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Radar dataKey="value" stroke="#ff6333" fill="#ff6333" fillOpacity={0.22} isAnimationActive={false} />
          </RadarChart>
        </ResponsiveContainer>
        <figcaption className="text-center font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">
          Observed accuracy per skill · (not yet) = not practiced yet
        </figcaption>
      </figure>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Skill profile table</caption>
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th scope="col" className="py-2 pr-3 font-normal">Skill</th>
              <th scope="col" className="py-2 pr-3 font-normal">Attempts</th>
              <th scope="col" className="py-2 pr-3 font-normal">Observed accuracy</th>
              <th scope="col" className="py-2 pr-3 font-normal">Avg. confidence</th>
              <th scope="col" className="py-2 font-normal">Status</th>
            </tr>
          </thead>
          <tbody>
            {skills.map((s) => {
              const status = getSkillStatus(s);
              return (
                <tr key={s.skillId} className="border-b border-line/60">
                  <th scope="row" className="py-2.5 pr-3 font-normal text-cream">
                    {SKILL_LABELS[s.skillId].label}
                  </th>
                  <td className="py-2.5 pr-3 font-mono text-muted">{s.attempts}</td>
                  <td className="py-2.5 pr-3 font-mono">{s.attempts ? `${pct(s.proficiency)} (${s.correctAttempts}/${s.attempts})` : "Not yet"}</td>
                  <td className="py-2.5 pr-3 font-mono text-muted">{s.confidence === null ? "n/a" : pct(s.confidence)}</td>
                  <td className={cn("py-2.5 text-xs", STATUS_COLOR[status])}>{SKILL_STATUS_LABELS[status]}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-3 text-xs leading-relaxed text-faint">
          A skill is credited whenever a message that relies on it is judged. These are performance measures on training tasks, not psychological or clinical assessments. With fewer than 3 attempts, a skill is marked as too early to tell.
        </p>
      </div>
    </div>
  );
}
