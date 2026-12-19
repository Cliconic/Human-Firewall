import type {
  CalibrationBin,
  DetailedSimulationResult,
  PerformanceMetrics,
  Scenario,
  SkillTag,
} from "@/lib/types";
import { ALGORITHM_CONFIG } from "@/lib/learning/config";
import { evaluateDecision, isValidConfidence, joinResults, type DecisionOutcome } from "./outcome";
import { estimateSdt, type SdtCounts, type SdtEstimate } from "./sdt";

function mean(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function ratio(num: number, den: number): number | null {
  return den > 0 ? num / den : null;
}

/** Tally SDT outcomes for results that have a matching scenario and a resolved decision. */
export function countOutcomes(results: DetailedSimulationResult[], scenarios: Scenario[]): SdtCounts & { unresolved: number } {
  const counts = { hits: 0, misses: 0, falseAlarms: 0, correctRejections: 0, unresolved: 0 };
  for (const { result, scenario } of joinResults(results, scenarios)) {
    const outcome: DecisionOutcome = evaluateDecision(scenario.isFraudulent, result.decisionDetails.decision).outcome;
    if (outcome === "hit") counts.hits++;
    else if (outcome === "miss") counts.misses++;
    else if (outcome === "false-alarm") counts.falseAlarms++;
    else if (outcome === "correct-rejection") counts.correctRejections++;
    else counts.unresolved++;
  }
  return counts;
}

/**
 * The core metrics contract used by the dashboard and learning engine.
 *
 * - Results whose scenario is missing from `scenarios` are ignored.
 * - Unresolved ("verify" with no final classification) results count toward
 *   totalAttempts but not toward accuracy or SDT metrics.
 * - Invalid confidence values (non-finite or outside 0–1) are excluded from averages.
 * - Every metric that is undefined for the available data is null — never NaN, Infinity or 0.
 */
export function calculatePerformanceMetrics(
  results: DetailedSimulationResult[],
  scenarios: Scenario[],
): PerformanceMetrics {
  const joined = joinResults(results, scenarios);
  const counts = countOutcomes(results, scenarios);
  const resolved = counts.hits + counts.misses + counts.falseAlarms + counts.correctRejections;
  const sdt = estimateSdt(counts);

  const balancedAccuracy =
    sdt.hitRate !== null && sdt.falseAlarmRate !== null ? (sdt.hitRate + (1 - sdt.falseAlarmRate)) / 2 : null;

  return {
    totalAttempts: joined.length,
    accuracy: ratio(counts.hits + counts.correctRejections, resolved),
    hitRate: sdt.hitRate,
    falseAlarmRate: sdt.falseAlarmRate,
    balancedAccuracy,
    averageConfidence: mean(joined.map((j) => j.result.confidence).filter(isValidConfidence)),
    signalDetectionDPrime: sdt.dPrime,
    responseBias: sdt.criterion,
  };
}

export interface DetailedMetrics extends PerformanceMetrics {
  counts: SdtCounts & { unresolved: number };
  truePositiveRate: number | null;
  falsePositiveRate: number | null;
  trueNegativeRate: number | null;
  falseNegativeRate: number | null;
  sdt: SdtEstimate;
  /** True when both categories have at least `stableTrialsPerCategory` trials. */
  sdtIsStable: boolean;
  /** Share of attempts where the user used independent verification. */
  verificationRate: number | null;
  /** Share of attempts where the behavior was safe (see evaluateDecision). */
  safeBehaviorRate: number | null;
  /** Share of fraudulent messages handled safely. */
  safeOnFraudRate: number | null;
  calibration: CalibrationBin[];
  /** Mean confidence − accuracy. Positive = overconfident. Null if too few attempts. */
  calibrationGap: number | null;
}

export function calculateCalibration(results: DetailedSimulationResult[], scenarios: Scenario[]): CalibrationBin[] {
  const edges = ALGORITHM_CONFIG.scoring.calibrationBinEdges;
  const rows = joinResults(results, scenarios)
    .filter((j) => j.result.decisionDetails.decision !== "verify" && isValidConfidence(j.result.confidence))
    .map((j) => ({
      confidence: j.result.confidence,
      correct: evaluateDecision(j.scenario.isFraudulent, j.result.decisionDetails.decision).correct,
    }));
  const bins: CalibrationBin[] = [];
  for (let i = 0; i < edges.length - 1; i++) {
    const lower = edges[i] as number;
    const upper = edges[i + 1] as number;
    const inBin = rows.filter((r) => r.confidence >= lower && r.confidence < upper);
    bins.push({
      lower,
      upper: Math.min(upper, 1),
      count: inBin.length,
      meanConfidence: mean(inBin.map((r) => r.confidence)),
      accuracy: inBin.length ? inBin.filter((r) => r.correct).length / inBin.length : null,
    });
  }
  return bins;
}

export function calculateDetailedMetrics(results: DetailedSimulationResult[], scenarios: Scenario[]): DetailedMetrics {
  const base = calculatePerformanceMetrics(results, scenarios);
  const counts = countOutcomes(results, scenarios);
  const sdt = estimateSdt(counts);
  const joined = joinResults(results, scenarios);
  const { stableTrialsPerCategory, minAttemptsForCalibration } = ALGORITHM_CONFIG.scoring;

  const evaluations = joined.map((j) => ({
    ...evaluateDecision(j.scenario.isFraudulent, j.result.decisionDetails.decision),
    fraud: j.scenario.isFraudulent,
    verified: j.result.decisionDetails.verifiedIndependently,
  }));
  const fraudEvals = evaluations.filter((e) => e.fraud);
  const resolved = counts.hits + counts.misses + counts.falseAlarms + counts.correctRejections;

  return {
    ...base,
    counts,
    truePositiveRate: sdt.hitRate,
    falsePositiveRate: sdt.falseAlarmRate,
    trueNegativeRate: sdt.falseAlarmRate === null ? null : 1 - sdt.falseAlarmRate,
    falseNegativeRate: sdt.hitRate === null ? null : 1 - sdt.hitRate,
    sdt,
    sdtIsStable: sdt.signalTrials >= stableTrialsPerCategory && sdt.noiseTrials >= stableTrialsPerCategory,
    verificationRate: ratio(evaluations.filter((e) => e.verified).length, evaluations.length),
    safeBehaviorRate: ratio(evaluations.filter((e) => e.safe).length, evaluations.length),
    safeOnFraudRate: ratio(fraudEvals.filter((e) => e.safe).length, fraudEvals.length),
    calibration: calculateCalibration(results, scenarios),
    calibrationGap:
      resolved >= minAttemptsForCalibration && base.averageConfidence !== null && base.accuracy !== null
        ? base.averageConfidence - base.accuracy
        : null,
  };
}

export interface SkillBreakdown {
  skillId: SkillTag;
  attempts: number;
  correct: number;
  accuracy: number | null;
}

/** Observed accuracy per skill tag (a scenario contributes to every tag it carries). */
export function calculateSkillBreakdown(
  results: DetailedSimulationResult[],
  scenarios: Scenario[],
  skills: readonly SkillTag[],
): SkillBreakdown[] {
  const joined = joinResults(results, scenarios).filter((j) => j.result.decisionDetails.decision !== "verify");
  return skills.map((skillId) => {
    const rows = joined.filter((j) => j.scenario.skillTags.includes(skillId));
    const correct = rows.filter((j) => evaluateDecision(j.scenario.isFraudulent, j.result.decisionDetails.decision).correct).length;
    return { skillId, attempts: rows.length, correct, accuracy: ratio(correct, rows.length) };
  });
}

/** Cumulative accuracy after each attempt, in chronological order (for the "accuracy over time" chart). */
export function accuracyOverTime(
  results: DetailedSimulationResult[],
  scenarios: Scenario[],
): { attempt: number; cumulativeAccuracy: number; completedAt: string }[] {
  const joined = joinResults(results, scenarios)
    .filter((j) => j.result.decisionDetails.decision !== "verify")
    .sort((a, b) => a.result.completedAt.localeCompare(b.result.completedAt));
  let correct = 0;
  return joined.map((j, i) => {
    if (evaluateDecision(j.scenario.isFraudulent, j.result.decisionDetails.decision).correct) correct++;
    return { attempt: i + 1, cumulativeAccuracy: correct / (i + 1), completedAt: j.result.completedAt };
  });
}
