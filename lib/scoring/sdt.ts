import { ALGORITHM_CONFIG } from "@/lib/learning/config";
import { inverseNormalCdf, normalCdf } from "./normal";

/**
 * Signal Detection Theory (SDT) calculations.
 *
 * Convention: "signal" = fraudulent message, "yes" = user flagged it suspicious.
 *   hit rate H         = P(flag | fraudulent)
 *   false-alarm rate F = P(flag | legitimate)
 *   d′ = Z(H) − Z(F)                    (sensitivity / discrimination)
 *   c  = −0.5 × [Z(H) + Z(F)]           (criterion; c < 0 = leans "suspicious")
 * where Z is the inverse standard-normal CDF.
 */

export interface SdtCounts {
  hits: number;
  misses: number;
  falseAlarms: number;
  correctRejections: number;
}

export interface SdtEstimate {
  /** Raw observed rates (may be exactly 0 or 1). */
  hitRate: number | null;
  falseAlarmRate: number | null;
  /** Log-linear corrected rates used for d′ and c. */
  correctedHitRate: number | null;
  correctedFalseAlarmRate: number | null;
  dPrime: number | null;
  criterion: number | null;
  signalTrials: number;
  noiseTrials: number;
}

function isCount(n: number): boolean {
  return Number.isInteger(n) && n >= 0;
}

/**
 * Log-linear correction (Hautus, 1995): (count + 0.5) / (trials + 1).
 * Returns null when there are no trials.
 */
export function logLinearRate(count: number, trials: number): number | null {
  if (!isCount(count) || !isCount(trials) || trials === 0 || count > trials) return null;
  const { logLinearCountAdjustment, logLinearTrialAdjustment } = ALGORITHM_CONFIG.scoring;
  return (count + logLinearCountAdjustment) / (trials + logLinearTrialAdjustment);
}

export function dPrimeFromRates(hitRate: number, falseAlarmRate: number): number | null {
  const zH = inverseNormalCdf(hitRate);
  const zF = inverseNormalCdf(falseAlarmRate);
  if (zH === null || zF === null) return null;
  return zH - zF;
}

export function criterionFromRates(hitRate: number, falseAlarmRate: number): number | null {
  const zH = inverseNormalCdf(hitRate);
  const zF = inverseNormalCdf(falseAlarmRate);
  if (zH === null || zF === null) return null;
  return -0.5 * (zH + zF);
}

/**
 * Compute SDT estimates from outcome counts. Discrimination metrics (d′, c) are
 * only returned when both categories have at least `minTrialsPerCategoryForSdt` trials.
 */
export function estimateSdt(counts: SdtCounts): SdtEstimate {
  const valid = [counts.hits, counts.misses, counts.falseAlarms, counts.correctRejections].every(isCount);
  const signalTrials = valid ? counts.hits + counts.misses : 0;
  const noiseTrials = valid ? counts.falseAlarms + counts.correctRejections : 0;
  const hitRate = signalTrials > 0 ? counts.hits / signalTrials : null;
  const falseAlarmRate = noiseTrials > 0 ? counts.falseAlarms / noiseTrials : null;

  const min = ALGORITHM_CONFIG.scoring.minTrialsPerCategoryForSdt;
  const enough = signalTrials >= min && noiseTrials >= min;
  const correctedHitRate = enough ? logLinearRate(counts.hits, signalTrials) : null;
  const correctedFalseAlarmRate = enough ? logLinearRate(counts.falseAlarms, noiseTrials) : null;

  const dPrime =
    correctedHitRate !== null && correctedFalseAlarmRate !== null
      ? dPrimeFromRates(correctedHitRate, correctedFalseAlarmRate)
      : null;
  const criterion =
    correctedHitRate !== null && correctedFalseAlarmRate !== null
      ? criterionFromRates(correctedHitRate, correctedFalseAlarmRate)
      : null;

  return { hitRate, falseAlarmRate, correctedHitRate, correctedFalseAlarmRate, dPrime, criterion, signalTrials, noiseTrials };
}

/**
 * Theoretical equal-variance Gaussian model used by the Research Lab demo.
 * Legitimate evidence ~ N(0, 1), fraudulent evidence ~ N(d′, 1); flag if evidence > threshold.
 */
export function theoreticalRates(dPrime: number, threshold: number): {
  hitRate: number;
  falseAlarmRate: number;
  balancedAccuracy: number;
  criterion: number;
} {
  const hitRate = 1 - normalCdf(threshold - dPrime);
  const falseAlarmRate = 1 - normalCdf(threshold);
  return {
    hitRate,
    falseAlarmRate,
    balancedAccuracy: (hitRate + (1 - falseAlarmRate)) / 2,
    // In this parameterization, c is the threshold's distance from the midpoint of the two means.
    criterion: threshold - dPrime / 2,
  };
}
