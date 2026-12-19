import type { DetailedSimulationResult, Scenario, UserDecision } from "@/lib/types";

let counter = 0;

export function makeScenario(id: string, isFraudulent: boolean, skillTags: string[] = ["link-inspection"], extra: Partial<Scenario> = {}): Scenario {
  return {
    id,
    type: "email",
    difficulty: 2,
    isFraudulent,
    skillTags,
    explanation: "test",
    recommendedLessonIds: [],
    ...extra,
  };
}

export function makeResult(
  scenarioId: string,
  decision: UserDecision,
  opts: { confidence?: number; verified?: boolean; completedAt?: string } = {},
): DetailedSimulationResult {
  counter++;
  return {
    scenarioId,
    correct: false, // recomputed by scoring from decision + ground truth
    confidence: opts.confidence ?? 0.8,
    responseTimeMs: 1000,
    actionsTaken: ["open"],
    decisionDetails: { decision, verifiedIndependently: opts.verified ?? false, selectedReasonTags: [] },
    completedAt: opts.completedAt ?? new Date(Date.UTC(2026, 0, 1, 0, 0, counter)).toISOString(),
    scenarioVersion: 1,
  };
}

/** n fraudulent + n legitimate scenarios. */
export function makeLibrary(n: number) {
  const fraud = Array.from({ length: n }, (_, i) => makeScenario(`f${i}`, true));
  const legit = Array.from({ length: n }, (_, i) => makeScenario(`l${i}`, false));
  return { fraud, legit, all: [...fraud, ...legit] };
}
