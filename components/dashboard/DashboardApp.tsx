"use client";

import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { allScenarios } from "@/data/scenarios";
import { lessons } from "@/data/lessons";
import { accuracyOverTime, calculateDetailedMetrics } from "@/lib/scoring/metrics";
import { recommendLessons, recommendNextScenarios } from "@/lib/learning/recommend";
import { useLearningProfile } from "@/lib/storage/hooks";
import { ButtonLink } from "@/components/ui/Button";
import { FigLabel } from "@/components/ui/FigLabel";
import { StatTile } from "./StatTile";
import { SkillProfile } from "./SkillProfile";
import { PerformanceAnalysis } from "./PerformanceAnalysis";
import { Recommendations } from "./Recommendations";
import { HistoryTable } from "./HistoryTable";
import { PrivacyPanel } from "./PrivacyPanel";
import { pct } from "./format";

function Section({ id, label, title, children }: { id: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line py-12">
      <FigLabel>{label}</FigLabel>
      <h2 id={id} className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-cream">
        {title}
      </h2>
      <div className="mt-8">{children}</div>
    </section>
  );
}

export function DashboardApp() {
  const { profile, status } = useLearningProfile();

  const derived = useMemo(() => {
    if (!profile) return null;
    return {
      metrics: calculateDetailedMetrics(profile.simulationHistory, allScenarios),
      timeline: accuracyOverTime(profile.simulationHistory, allScenarios),
      lessonRecs: recommendLessons(profile, lessons, allScenarios),
      scenarioRecs: recommendNextScenarios(profile, allScenarios, 3),
    };
  }, [profile]);

  if (!profile || !derived) {
    return <p className="py-24 text-center text-sm text-muted" role="status">Loading your local progress…</p>;
  }

  const empty = profile.totalScenarios === 0;

  return (
    <div>
      <header className="pb-10 pt-14">
        <FigLabel>Personal dashboard · stored only in this browser</FigLabel>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-cream sm:text-5xl">Your learning profile</h1>
        {status === "corrupted" && (
          <p role="alert" className="mt-4 rounded-lg border border-signal/40 bg-signal-soft p-3 text-sm text-cream">
            Your saved progress couldn&apos;t be read (it may have been from an incompatible version), so we started a fresh profile.
          </p>
        )}
      </header>

      {empty ? (
        <section className="relative overflow-hidden rounded-[14px] border border-line bg-obsidian-2 bg-grid-dark p-8 sm:p-14">
          <div className="max-w-xl">
            <FigLabel>No training yet</FigLabel>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-cream sm:text-5xl">Your profile is a blank page.</h2>
            <p className="mt-4 leading-relaxed text-muted">
              Complete a training session and this dashboard will show how well you tell genuine messages from deceptive ones, which skills you&apos;ve practiced, how your confidence compares with your accuracy, and what to learn next.
            </p>
            <ButtonLink href="/simulation" size="lg" className="mt-8">
              Start your first session <ArrowRight className="size-4" aria-hidden />
            </ButtonLink>
            {profile.completedLessonIds.length > 0 && (
              <p className="mt-6 text-sm text-faint">You&apos;ve completed {profile.completedLessonIds.length} Academy lesson{profile.completedLessonIds.length > 1 ? "s" : ""}.</p>
            )}
          </div>
          <svg aria-hidden viewBox="0 0 200 200" className="absolute -right-10 bottom-0 hidden h-72 w-72 opacity-60 md:block">
            {[0, 1, 2, 3, 4, 5].map((r) =>
              [0, 1, 2, 3].map((c) => (
                <rect key={`${r}-${c}`} x={c * 44 + (r % 2) * 22 + 10} y={r * 30 + 10} width={38} height={24} rx={3} fill={r === 2 && c === 1 ? "#f3f0e7" : "none"} stroke="#ff6333" strokeOpacity={0.5} />
              )),
            )}
          </svg>
        </section>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] border border-line bg-line md:grid-cols-5">
            <StatTile label="Completed scenarios" value={profile.totalScenarios} />
            <StatTile label="Classification accuracy" value={pct(derived.metrics.accuracy)} hint={`${profile.correctScenarios} correct`} />
            <StatTile label="Verified independently" value={pct(derived.metrics.verificationRate)} hint={`Safe behavior: ${pct(derived.metrics.safeBehaviorRate)}`} />
            <StatTile label="Average confidence" value={pct(derived.metrics.averageConfidence)} />
            <StatTile label="Completed lessons" value={`${profile.completedLessonIds.length}/${lessons.length}`} />
          </dl>

          <Section id="recs" label="Recommended for you" title="What to practice next">
            <Recommendations lessons={derived.lessonRecs} scenarios={derived.scenarioRecs} />
          </Section>

          <Section id="skills" label="Skill profile" title="Security and judgment skills">
            <SkillProfile skills={profile.skills} />
          </Section>

          <Section id="perf" label="Performance analysis" title="How well you tell real from fake">
            <PerformanceAnalysis metrics={derived.metrics} timeline={derived.timeline} />
          </Section>

          <Section id="history" label="Training history" title="Your decisions">
            <HistoryTable history={profile.simulationHistory} />
          </Section>
        </>
      )}

      <div className="py-12">
        <PrivacyPanel />
      </div>
    </div>
  );
}
