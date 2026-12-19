"use client";

import { ArrowLeft, StickyNote } from "lucide-react";
import { useState } from "react";
import type { AuthoredEmailScenario, EvidenceLocation } from "@/lib/types";
import type { MessageState } from "@/lib/simulation/session";
import { toVisibleScenario } from "@/data/scenarios";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { EmailMessage } from "./EmailMessage";
import { DecisionPanel, type DecisionSubmission } from "./DecisionPanel";
import { ContactDirectory } from "./ContactDirectory";
import { FeedbackPanel } from "./FeedbackPanel";

export function MessageViewer({
  scenario,
  state,
  onAction,
  onContact,
  onSubmit,
  onContinue,
  continueLabel,
  rewardNotice,
  onBack,
}: {
  scenario: AuthoredEmailScenario;
  state: MessageState;
  onAction: (action: string) => void;
  onContact: (contactId: string) => void;
  onSubmit: (s: DecisionSubmission) => void;
  onContinue: () => void;
  continueLabel: string;
  rewardNotice?: { xpDelta: number; falseAlarm: boolean };
  onBack?: () => void;
}) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const visible = toVisibleScenario(scenario);
  const decided = state.result !== null;
  const stamp = state.result && state.result.decisionDetails.decision !== "verify"
    ? evaluateDecision(scenario.isFraudulent, state.result.decisionDetails.decision).correct ? "approved" : "denied"
    : undefined;

  const highlights: Partial<Record<EvidenceLocation, number[]>> | undefined = decided
    ? scenario.debrief.evidence.reduce<Partial<Record<EvidenceLocation, number[]>>>((acc, e, i) => {
        if (e.location !== "context") (acc[e.location] ??= []).push(i + 1);
        return acc;
      }, {})
    : undefined;
  const contextMarks = decided
    ? scenario.debrief.evidence.flatMap((e, i) => (e.location === "context" ? [i + 1] : []))
    : [];

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6 lg:p-8">
      {onBack && (
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-[0.85rem] text-mail-accent lg:hidden">
          <ArrowLeft className="size-4" aria-hidden /> Back to messages
        </button>
      )}

      <EmailMessage content={visible.content} onAction={onAction} highlights={highlights} stamp={stamp} rewardNotice={rewardNotice} />

      <aside
        aria-label="What you know"
        className={`rounded-lg border bg-[#fffbea] p-4 text-[0.88rem] leading-relaxed ${contextMarks.length ? "border-[#ff6333] border-dashed" : "border-[#efe3b0]"}`}
      >
        <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wide text-[#7a6a2a]">
          <StickyNote className="size-3.5" aria-hidden /> What you know
          {contextMarks.map((m) => (
            <span key={m} className="ml-1 grid size-5 place-items-center rounded-full bg-[#ff6333] font-mono text-[0.62rem] text-[#0b0d10]">
              {m}
            </span>
          ))}
        </p>
        <p className="mt-1 text-[#3d3519]">{visible.context}</p>
      </aside>

      {!decided && (
        <>
          {directoryOpen && (
            <ContactDirectory
              relevantContactId={scenario.debrief.verificationOutcome.contactId}
              relevantResponse={scenario.debrief.verificationOutcome.response}
              contactsTried={state.contactsTried}
              onContact={onContact}
              onClose={() => setDirectoryOpen(false)}
            />
          )}
          <DecisionPanel
            key={scenario.id}
            onSubmit={onSubmit}
            onVerify={() => {
              setDirectoryOpen(true);
              onAction("open-directory");
            }}
            hasVerified={state.contactsTried.length > 0}
            verificationAvailable={visible.verificationAvailable}
          />
        </>
      )}

      {decided && state.result && <FeedbackPanel scenario={scenario} result={state.result} onContinue={onContinue} continueLabel={continueLabel} />}
    </div>
  );
}
