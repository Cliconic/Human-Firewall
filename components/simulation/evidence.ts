import type { AuthoredEmailScenario, EvidenceLocation } from "@/lib/types";
import type { EvidenceNote } from "./EmailMessage";

/** Group a scenario's debrief clues by where they appear, for the hover markers. */
export function evidenceByLocation(scenario: AuthoredEmailScenario): Partial<Record<EvidenceLocation, EvidenceNote[]>> {
  return scenario.debrief.evidence.reduce<Partial<Record<EvidenceLocation, EvidenceNote[]>>>((acc, e) => {
    (acc[e.location] ??= []).push({ cue: e.cue, detail: e.detail });
    return acc;
  }, {});
}
