"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, ShieldCheck, ShieldAlert } from "lucide-react";
import type { AuthoredEmailScenario, DetailedSimulationResult } from "@/lib/types";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { getLesson } from "@/data/lessons";
import { getContact } from "@/data/scenarios";
import { cn } from "@/components/ui/cn";

function confidenceMessage(correct: boolean, confidence: number): string {
  const sure = confidence >= 0.8;
  if (correct && sure) return "You were confident and correct — that's good calibration.";
  if (correct) return "You were right, though unsure. Knowing the cues below can make you more confident next time.";
  if (sure) return "You felt sure, but this one got past you. Confident misses are exactly what deceptive messages aim for — worth a moment of reflection, not blame.";
  return "You were unsure — that feeling is a useful signal to verify before deciding.";
}

function safetyMessage(isFraudulent: boolean, decision: string, verified: boolean): { safe: boolean; text: string } {
  const ev = evaluateDecision(isFraudulent, decision === "suspicious" ? "suspicious" : "legitimate");
  let text: string;
  if (ev.outcome === "hit") text = "Safe behavior: reporting it stopped the harmful action before it happened.";
  else if (ev.outcome === "miss") text = "Unsafe behavior: trusting this message would have led you to take the risky action it asked for.";
  else if (ev.outcome === "false-alarm") text = "Safe, but a false alarm. Reporting real messages has costs: missed work, ignored alerts, and alarm fatigue.";
  else text = "Safe and appropriate: trusting a genuine message lets real work get done.";
  if (verified) text += " You also verified through a trusted channel — the most reliable habit there is.";
  return { safe: ev.safe, text };
}

/**
 * Post-decision feedback. Visually transitions from the neutral mail UI back into
 * HumanFirewall's editorial identity. Specific to the scenario; never shaming.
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
  const decision = result.decisionDetails.decision;
  const correct = evaluateDecision(scenario.isFraudulent, decision).correct;
  const safety = safetyMessage(scenario.isFraudulent, decision, result.decisionDetails.verifiedIndependently);
  const contact = getContact(scenario.debrief.verificationOutcome.contactId);
  const lessons = scenario.recommendedLessonIds.map(getLesson).filter((l) => l !== undefined);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Feedback"
      className="@container overflow-hidden rounded-[14px] bg-obsidian font-sans text-cream"
    >
      <div className="border-b border-line p-6">
        <p className={cn("flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em]", correct ? "text-verified" : "text-signal")}>
          {correct ? <CheckCircle2 className="size-4" aria-hidden /> : <CircleAlert className="size-4" aria-hidden />}
          {correct ? "Correct classification" : "Not quite"} · this message was {scenario.isFraudulent ? "deceptive" : "legitimate"}
        </p>
        <h3 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">{scenario.isFraudulent ? "Not everything is what it seems." : "Sometimes, it's exactly what it seems."}</h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-cream/85">{scenario.explanation}</p>
        <div className={cn("mt-4 flex items-start gap-2 rounded-lg border p-3 text-sm", safety.safe ? "border-verified/30 bg-verified/5" : "border-signal/40 bg-signal-soft")}>
          {safety.safe ? <ShieldCheck className="mt-0.5 size-4 shrink-0 text-verified" aria-hidden /> : <ShieldAlert className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />}
          <p>{safety.text}</p>
        </div>
      </div>

      <div className="grid gap-px bg-line @2xl:grid-cols-2">
        <div className="bg-obsidian p-6">
          <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">Evidence</p>
          <ol className="mt-3 space-y-3 text-sm">
            {scenario.debrief.evidence.map((e, i) => (
              <li key={e.cue} className="flex gap-3">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-signal font-mono text-[0.62rem] font-semibold text-obsidian">{i + 1}</span>
                <span>
                  <span className="font-medium">{e.cue}.</span> <span className="text-muted">{e.detail}</span>
                </span>
              </li>
            ))}
          </ol>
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
            <p className="mt-2 text-sm text-muted">{confidenceMessage(correct, result.confidence)}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-line p-6 @xl:flex-row @xl:items-center @xl:justify-between">
        <div className="flex flex-wrap gap-2">
          {lessons.map((l) => (
            <Link key={l.id} href={`/academy/${l.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-xs text-cream hover:bg-white/5">
              <BookOpen className="size-3.5" aria-hidden /> {l.title}
            </Link>
          ))}
        </div>
        {onContinue && (
          <button type="button" onClick={onContinue} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-signal px-5 text-sm font-medium text-obsidian hover:bg-[#ff7a4f]">
            {continueLabel} <ArrowRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </motion.section>
  );
}
