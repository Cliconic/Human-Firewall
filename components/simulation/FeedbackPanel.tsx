"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BookOpen, CheckCircle2, ChevronDown, CircleAlert, ShieldCheck, ShieldAlert } from "lucide-react";
import type { AuthoredEmailScenario, DetailedSimulationResult } from "@/lib/types";
import { evaluateDecision, type DecisionEvaluation } from "@/lib/scoring/outcome";
import { getLesson } from "@/data/lessons";
import { getContact } from "@/data/scenarios";
import { cn } from "@/components/ui/cn";

function confidenceMessage(correct: boolean, confidence: number): string {
  const sure = confidence >= 0.8;
  if (correct && sure) return "You were confident and correct. That's good calibration.";
  if (correct) return "You were right, though unsure. Knowing these cues can make you more confident next time.";
  if (sure) return "You felt sure, but this one got past you. Confident misses are exactly what deceptive messages aim for.";
  return "You were unsure, and that feeling is a useful signal to verify before deciding.";
}

function verdict(outcome: DecisionEvaluation["outcome"], isFraudulent: boolean): { title: string; sub: string } {
  const truth = isFraudulent ? "This one was a scam." : "This one was genuine.";
  switch (outcome) {
    case "hit":
      return { title: "Nice catch!", sub: "You spotted the scam." };
    case "correct-rejection":
      return { title: "Nice call!", sub: "You're right, it's genuine." };
    case "unresolved":
      return { title: "Good instinct to check.", sub: truth };
    default:
      return { title: "Not quite.", sub: truth };
  }
}

function safetyLine(outcome: DecisionEvaluation["outcome"], verified: boolean): string {
  const base =
    outcome === "hit"
      ? "Reporting it stopped the harm before it happened."
      : outcome === "miss"
        ? "Trusting it would have led you to do exactly what the scammer wanted."
        : outcome === "false-alarm"
          ? "Safe, but reporting real messages costs time and wears down trust in alerts."
          : outcome === "unresolved"
            ? "Checking first is always safe."
            : "Trusting a genuine message lets real work get done.";
  return verified && outcome !== "unresolved" ? `${base} Checking through a trusted channel was the right habit.` : base;
}

/**
 * Post-decision feedback. Leads with the verdict and one plain sentence; the
 * individual clues live on the email as hover markers. Deeper material sits in
 * a disclosure so it never stands between the learner and the next message.
 */
export function FeedbackPanel({
  scenario,
  result,
  onContinue,
  continueLabel = "Next message",
}: {
  scenario: AuthoredEmailScenario;
  result: DetailedSimulationResult;
  onContinue?: () => void;
  continueLabel?: string;
}) {
  const ev = evaluateDecision(scenario.isFraudulent, result.decisionDetails.decision);
  const v = verdict(ev.outcome, scenario.isFraudulent);
  const contact = getContact(scenario.debrief.verificationOutcome.contactId);
  const lessons = scenario.recommendedLessonIds.map(getLesson).filter((l) => l !== undefined);
  const good = ev.correct || ev.outcome === "unresolved";

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Feedback"
      className="@container overflow-hidden rounded-[14px] bg-obsidian font-sans text-cream"
    >
      <div className="p-6 sm:p-7">
        <p className={cn("flex items-center gap-2 font-serif text-3xl leading-tight sm:text-4xl", good ? "text-verified" : "text-signal")}>
          {good ? <CheckCircle2 className="size-7 shrink-0" aria-hidden /> : <CircleAlert className="size-7 shrink-0" aria-hidden />}
          {v.title}
        </p>
        <p className="mt-1 text-lg text-cream">{v.sub}</p>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-cream/90">{scenario.debrief.summary}</p>
        <p className="mt-4 flex items-start gap-2 text-sm text-muted">
          {ev.safe ? <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verified" aria-hidden /> : <ShieldAlert className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />}
          {safetyLine(ev.outcome, result.decisionDetails.verifiedIndependently)}
        </p>
        <p className="mt-2 text-sm text-faint">Hover or tap the orange markers on the email to see each clue.</p>

        <div className="mt-6 flex flex-col gap-4 @xl:flex-row @xl:items-center @xl:justify-between">
          <div className="flex flex-wrap gap-2">
            {lessons.map((l) => (
              <Link key={l.id} href={`/academy/${l.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs text-cream hover:bg-white/5">
                <BookOpen className="size-3.5" aria-hidden /> {l.title}
              </Link>
            ))}
          </div>
          {onContinue && (
            <button
              type="button"
              onClick={onContinue}
              className="hf-cta-glow inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-signal px-7 text-base font-medium text-obsidian hover:bg-[#ff7a4f]"
            >
              {continueLabel} <ArrowRight className="size-4" aria-hidden />
            </button>
          )}
        </div>
      </div>

      <details className="group border-t border-line">
        <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-4 text-sm text-muted hover:text-cream sm:px-7 [&::-webkit-details-marker]:hidden">
          Go deeper: every clue and the science behind it
          <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
        </summary>
        <div className="grid gap-px bg-line @2xl:grid-cols-2">
          <div className="bg-obsidian p-6">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">The clues</p>
            <ul className="mt-3 space-y-3 text-sm">
              {scenario.debrief.evidence.map((e) => (
                <li key={e.cue}>
                  <span className="font-medium">{e.cue}.</span> <span className="text-muted">{e.detail}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-6 bg-obsidian p-6">
            <div>
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">The cognitive science</p>
              <ul className="mt-3 space-y-3 text-sm">
                {scenario.debrief.cognitiveConcepts.map((c) => (
                  <li key={c.name}>
                    <span className="font-[family-name:var(--font-hand)] text-xl text-signal">{c.name}</span>
                    <p className="text-muted">{c.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">How to verify safely</p>
              <p className="mt-2 text-sm leading-relaxed">{scenario.safeAction}</p>
              {contact && (
                <p className="mt-2 text-sm text-muted">
                  Checking with <span className="text-cream">{contact.name}</span> ({contact.channel.toLowerCase()}): “{scenario.debrief.verificationOutcome.response}”
                </p>
              )}
            </div>
            <div>
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">Confidence</p>
              <p className="mt-2 text-sm text-muted">{confidenceMessage(ev.correct, result.confidence)}</p>
            </div>
          </div>
        </div>
      </details>
    </motion.section>
  );
}
