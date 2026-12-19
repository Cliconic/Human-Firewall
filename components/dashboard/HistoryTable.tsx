"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { DetailedSimulationResult } from "@/lib/types";
import { getScenario } from "@/data/scenarios";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { FeedbackPanel } from "@/components/simulation/FeedbackPanel";
import { EmailMessage } from "@/components/simulation/EmailMessage";
import { evidenceByLocation } from "@/components/simulation/evidence";
import { CONFIDENCE_OPTIONS } from "@/components/simulation/constants";
import { pct, shortDate } from "./format";

function confidenceLabel(c: number) {
  return CONFIDENCE_OPTIONS.find((o) => Math.abs(o.value - c) < 0.001)?.label ?? pct(c);
}

export function HistoryTable({ history }: { history: DetailedSimulationResult[] }) {
  const [review, setReview] = useState<DetailedSimulationResult | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (review && !ref.current?.open) ref.current?.showModal();
    if (!review && ref.current?.open) ref.current.close();
  }, [review]);

  const rows = [...history].reverse();
  const reviewScenario = review ? getScenario(review.scenarioId) : undefined;

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <caption className="sr-only">Training history, most recent first</caption>
          <thead>
            <tr className="border-b border-line text-xs text-muted">
              <th scope="col" className="py-2 pr-3 font-normal">Date</th>
              <th scope="col" className="py-2 pr-3 font-normal">Message</th>
              <th scope="col" className="py-2 pr-3 font-normal">Your decision</th>
              <th scope="col" className="py-2 pr-3 font-normal">Confidence</th>
              <th scope="col" className="py-2 pr-3 font-normal">Result</th>
              <th scope="col" className="py-2 font-normal"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const s = getScenario(r.scenarioId);
              const ev = s ? evaluateDecision(s.isFraudulent, r.decisionDetails.decision) : null;
              return (
                <tr key={`${r.scenarioId}-${r.completedAt}`} className="border-b border-line/60">
                  <td className="py-2.5 pr-3 text-muted">{shortDate(r.completedAt)}</td>
                  <td className="max-w-[18rem] truncate py-2.5 pr-3 text-cream">{s?.content.subject ?? <span className="text-faint">Retired scenario</span>}</td>
                  <td className="py-2.5 pr-3">
                    {r.decisionDetails.decision === "suspicious" ? "Reported" : r.decisionDetails.decision === "legitimate" ? "Trusted" : "Unresolved"}
                    {r.decisionDetails.verifiedIndependently && <span className="ml-1.5 rounded bg-verified/10 px-1.5 py-0.5 text-[0.65rem] text-verified">verified</span>}
                  </td>
                  <td className="py-2.5 pr-3 text-muted">{confidenceLabel(r.confidence)}</td>
                  <td className={`py-2.5 pr-3 ${ev?.correct || ev?.outcome === "unresolved" ? "text-verified" : "text-signal"}`}>{ev ? (ev.correct ? "Correct" : ev.outcome === "false-alarm" ? "False alarm" : ev.outcome === "unresolved" ? "Chose to verify" : "Missed") : "n/a"}</td>
                  <td className="py-2.5 text-right">
                    {s && (
                      <button type="button" onClick={() => setReview(r)} className="text-xs text-muted underline-offset-4 hover:text-cream hover:underline">
                        Review
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <dialog
        ref={ref}
        onClose={() => setReview(null)}
        aria-label="Scenario review"
        className="m-auto max-h-[90vh] w-[min(94vw,820px)] overflow-y-auto rounded-[14px] bg-transparent p-0 backdrop:bg-black/70"
      >
        {review && reviewScenario && (
          <div className="relative space-y-3">
            <button type="button" onClick={() => setReview(null)} aria-label="Close review" className="absolute right-3 top-3 z-10 grid size-8 place-items-center rounded-full bg-graphite text-cream hover:bg-graphite-2">
              <X className="size-4" aria-hidden />
            </button>
            <div className="rounded-[14px] bg-white p-4 sm:p-6">
              <EmailMessage content={reviewScenario.content} evidence={evidenceByLocation(reviewScenario)} sideNotes={false} compact />
            </div>
            <FeedbackPanel scenario={reviewScenario} result={review} />
          </div>
        )}
      </dialog>
    </>
  );
}
