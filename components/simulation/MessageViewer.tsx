"use client";

import { ArrowLeft, StickyNote } from "lucide-react";
import { useState } from "react";
import type { AuthoredEmailScenario } from "@/lib/types";
import type { MessageState } from "@/lib/simulation/session";
import { toVisibleScenario } from "@/data/scenarios";
import { EmailMessage, Highlight } from "./EmailMessage";
import { evidenceByLocation } from "./evidence";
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
  onBack,
}: {
  scenario: AuthoredEmailScenario;
  state: MessageState;
  onAction: (action: string) => void;
  onContact: (contactId: string) => void;
  onSubmit: (s: DecisionSubmission) => void;
  onContinue: () => void;
  continueLabel: string;
  onBack?: () => void;
}) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const visible = toVisibleScenario(scenario);
  const decided = state.result !== null;

  const evidence = decided ? evidenceByLocation(scenario) : undefined;

  return (
    <div className="mx-auto max-w-3xl space-y-5 p-4 sm:p-6 lg:p-8">
      {onBack && (
        <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-[0.85rem] text-mail-accent lg:hidden">
          <ArrowLeft className="size-4" aria-hidden /> Back to messages
        </button>
      )}

      <EmailMessage content={visible.content} onAction={onAction} evidence={evidence} sideNotes={false} />

      <Highlight notes={evidence?.context} placement="above">
        <aside aria-label="What you know" className="rounded-lg border border-[#efe3b0] bg-[#fffbea] p-4 text-[0.88rem] leading-relaxed">
          <p className="flex items-center gap-1.5 text-[0.72rem] font-semibold uppercase tracking-wide text-[#7a6a2a]">
            <StickyNote className="size-3.5" aria-hidden /> What you know
          </p>
          <p className="mt-1 text-[#3d3519]">{visible.context}</p>
        </aside>
      </Highlight>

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
