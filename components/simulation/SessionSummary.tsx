"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, RotateCcw } from "lucide-react";
import type { AuthoredEmailScenario, LearningProfile } from "@/lib/types";
import { calculateDetailedMetrics } from "@/lib/scoring/metrics";
import { recommendLessons } from "@/lib/learning/recommend";
import { lessons, getLesson } from "@/data/lessons";
import { allScenarios } from "@/data/scenarios";
import type { SessionState } from "@/lib/simulation/session";
import { FigLabel } from "@/components/ui/FigLabel";

export function SessionSummary({
  session,
  scenarios,
  profile,
  onNewSession,
  onReview,
}: {
  session: SessionState;
  scenarios: AuthoredEmailScenario[];
  profile: LearningProfile;
  onNewSession: () => void;
  onReview: (id: string) => void;
}) {
  const results = session.scenarioIds.flatMap((id) => (session.messages[id]?.result ? [session.messages[id]!.result!] : []));
  const m = calculateDetailedMetrics(results, scenarios);
  const recs = recommendLessons(profile, lessons, allScenarios);
  const pct = (v: number | null) => (v === null ? "n/a" : `${Math.round(v * 100)}%`);
  const correct = m.counts.hits + m.counts.correctRejections;

  return (
    <div className="min-h-full bg-obsidian bg-grid-dark p-4 font-sans text-cream sm:p-8">
      <div className="mx-auto max-w-3xl">
        <FigLabel>Session complete</FigLabel>
        <h2 className="mt-4 font-serif text-5xl leading-none sm:text-6xl">
          {correct} of {results.length} <em className="text-signal">judged correctly.</em>
        </h2>
        <p className="mt-4 max-w-xl text-muted">
          You caught {m.counts.hits} of {m.counts.hits + m.counts.misses} deceptive messages and trusted {m.counts.correctRejections} of {m.counts.correctRejections + m.counts.falseAlarms} legitimate ones.
          {m.verificationRate ? ` You verified ${Math.round(m.verificationRate * 100)}% of messages through a trusted channel.` : ""}
        </p>

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-4">
          {[
            { k: "Scam detection rate", v: pct(m.hitRate) },
            { k: "False alarm rate", v: pct(m.falseAlarmRate) },
            { k: "Balanced accuracy", v: pct(m.balancedAccuracy) },
            { k: "Safe behavior", v: pct(m.safeBehaviorRate) },
          ].map((s) => (
            <div key={s.k} className="bg-obsidian p-4">
              <dt className="text-xs text-muted">{s.k}</dt>
              <dd className="mt-1 font-mono text-2xl">{s.v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-faint">Based on one short session. These numbers will move a lot as you practice more.</p>

        <div className="mt-10">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint">Review your decisions</p>
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {session.scenarioIds.map((id) => {
              const s = scenarios.find((x) => x.id === id);
              const r = session.messages[id]?.result;
              if (!s || !r) return null;
              const ok = r.correct;
              const verified = r.decisionDetails.decision === "verify";
              const label = verified ? "Chose to verify" : ok ? "Correct" : s.isFraudulent ? "Missed" : "False alarm";
              return (
                <li key={id}>
                  <button type="button" onClick={() => onReview(id)} className="flex w-full items-center gap-3 py-3 text-left hover:bg-white/[0.03]">
                    <span className={`size-2 shrink-0 rounded-full ${ok || verified ? "bg-verified" : "bg-signal"}`} aria-hidden />
                    <span className="min-w-0 flex-1 truncate text-sm">{s.content.subject}</span>
                    <span className="shrink-0 text-xs text-muted">{label} · {s.isFraudulent ? "deceptive" : "legitimate"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {recs.length > 0 && (
          <div className="mt-10">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint">Recommended next</p>
            <ul className="mt-3 space-y-3">
              {recs.map((r) => {
                const l = getLesson(r.targetId);
                if (!l) return null;
                return (
                  <li key={r.targetId}>
                    <Link href={`/academy/${l.id}`} className="group flex items-start gap-3 rounded-lg border border-line p-4 hover:border-line-strong">
                      <BookOpen className="mt-0.5 size-4 text-signal" aria-hidden />
                      <span>
                        <span className="block font-medium group-hover:underline">{l.title}</span>
                        <span className="block text-sm text-muted">{r.reason}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/dashboard" className="inline-flex h-11 items-center gap-2 rounded-full bg-signal px-5 font-medium text-obsidian hover:bg-[#ff7a4f]">
            View your dashboard <ArrowRight className="size-4" aria-hidden />
          </Link>
          <button type="button" onClick={onNewSession} className="inline-flex h-11 items-center gap-2 rounded-full border border-line-strong px-5 text-cream hover:bg-white/5">
            <RotateCcw className="size-4" aria-hidden /> Start another session
          </button>
        </div>
      </div>
    </div>
  );
}
