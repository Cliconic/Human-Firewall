"use client";

import { BookUser, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { cn } from "@/components/ui/cn";
import { CONFIDENCE_OPTIONS, REASON_TAGS } from "./constants";

export interface DecisionSubmission {
  decision: "legitimate" | "suspicious";
  confidence: number;
  reasonTags: string[];
}

/**
 * Decision controls. "Verify first" opens the trusted-contact directory and does
 * not end the scenario: the user still makes a final classification afterwards.
 */
export function DecisionPanel({
  onSubmit,
  onVerify,
  hasVerified,
  verificationAvailable,
}: {
  onSubmit: (s: DecisionSubmission) => void;
  onVerify: () => void;
  hasVerified: boolean;
  verificationAvailable: boolean;
}) {
  const [decision, setDecision] = useState<"legitimate" | "suspicious" | null>(null);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [reasons, setReasons] = useState<string[]>([]);

  const choice = (d: "legitimate" | "suspicious", label: string, Icon: typeof ShieldCheck) => (
    <button
      type="button"
      onClick={() => setDecision(d)}
      aria-pressed={decision === d}
      className={cn(
        "flex flex-1 items-center justify-center gap-2 rounded-md border px-4 py-2.5 text-[0.9rem] font-medium transition-colors",
        decision === d ? "border-mail-accent bg-mail-selected text-mail-accent" : "border-mail-line bg-mail-panel hover:bg-mail-hover",
      )}
    >
      <Icon className="size-4" aria-hidden /> {label}
    </button>
  );

  return (
    <section aria-label="Your decision" className="@container rounded-lg border border-mail-line bg-mail-bg p-4">
      <p className="text-[0.85rem] font-semibold">{hasVerified ? "Now that you've checked, what's your call?" : "What would you do with this message?"}</p>
      <div className="mt-3 flex flex-col gap-2 @xl:flex-row">
        {choice("legitimate", "Looks legitimate", ShieldCheck)}
        {choice("suspicious", "Report as suspicious", ShieldAlert)}
        {verificationAvailable && (
          <button
            type="button"
            onClick={onVerify}
            className="flex flex-1 items-center justify-center gap-2 rounded-md border border-dashed border-mail-line px-4 py-2.5 text-[0.9rem] text-mail-muted hover:bg-mail-hover hover:text-mail-text"
          >
            <BookUser className="size-4" aria-hidden /> {hasVerified ? "Check with someone else" : "Not sure — verify first"}
          </button>
        )}
      </div>

      {decision && (
        <div className="mt-4 space-y-4 border-t border-mail-line pt-4">
          <fieldset>
            <legend className="text-[0.82rem] font-medium">How confident are you?</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 @lg:grid-cols-4">
              {CONFIDENCE_OPTIONS.map((o) => (
                <label
                  key={o.value}
                  className={cn(
                    "cursor-pointer rounded-md border px-3 py-2 text-center text-[0.82rem] transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[#1d4ed8]",
                    confidence === o.value ? "border-mail-accent bg-mail-selected text-mail-accent" : "border-mail-line bg-mail-panel hover:bg-mail-hover",
                  )}
                >
                  <input type="radio" name="confidence" className="sr-only" checked={confidence === o.value} onChange={() => setConfidence(o.value)} />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="text-[0.82rem] font-medium">
              What influenced you? <span className="font-normal text-mail-muted">(optional)</span>
            </legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {REASON_TAGS.map((r) => {
                const on = reasons.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setReasons((rs) => (on ? rs.filter((x) => x !== r.id) : [...rs, r.id]))}
                    className={cn("rounded-full border px-2.5 py-1 text-[0.75rem]", on ? "border-mail-accent bg-mail-selected text-mail-accent" : "border-mail-line bg-mail-panel hover:bg-mail-hover")}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.75rem] text-mail-muted">No time limit. Take as long as you need.</p>
            <button
              type="button"
              disabled={confidence === null}
              onClick={() => decision && confidence !== null && onSubmit({ decision, confidence, reasonTags: reasons })}
              className="rounded-md bg-mail-text px-5 py-2.5 text-[0.88rem] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Submit decision
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
