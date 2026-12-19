import type { DetailedSimulationResult, Scenario, UserDecision } from "@/lib/types";

/** SDT outcome category. "Signal" = fraudulent message; "yes" response = flagged suspicious. */
export type DecisionOutcome = "hit" | "miss" | "false-alarm" | "correct-rejection" | "unresolved";

export interface DecisionEvaluation {
  outcome: DecisionOutcome;
  /** Final classification matched ground truth. False for unresolved. */
  correct: boolean;
  /**
   * Behavioral safety, tracked separately from classification accuracy:
   * - fraudulent + flagged → safe
   * - fraudulent + trusted → unsafe (the harmful action would have happened)
   * - legitimate + either   → safe (flagging a real message is a false alarm, a cost, but not a harm)
   * - unresolved            → safe (no action taken)
   */
  safe: boolean;
}

export function evaluateDecision(isFraudulent: boolean, decision: UserDecision): DecisionEvaluation {
  if (decision === "verify") return { outcome: "unresolved", correct: false, safe: true };
  const flagged = decision === "suspicious";
  if (isFraudulent) {
    return flagged ? { outcome: "hit", correct: true, safe: true } : { outcome: "miss", correct: false, safe: false };
  }
  return flagged
    ? { outcome: "false-alarm", correct: false, safe: true }
    : { outcome: "correct-rejection", correct: true, safe: true };
}

/** Pair each result with its scenario, dropping results whose scenario no longer exists. */
export function joinResults<S extends Scenario>(
  results: DetailedSimulationResult[],
  scenarios: S[],
): { result: DetailedSimulationResult; scenario: S }[] {
  const byId = new Map(scenarios.map((s) => [s.id, s] as const));
  const out: { result: DetailedSimulationResult; scenario: S }[] = [];
  for (const result of results) {
    const scenario = byId.get(result.scenarioId);
    if (scenario) out.push({ result, scenario });
  }
  return out;
}

/** A confidence value is valid if it is a finite number in [0, 1]. Invalid values are excluded, never clamped. */
export function isValidConfidence(c: unknown): c is number {
  return typeof c === "number" && Number.isFinite(c) && c >= 0 && c <= 1;
}
