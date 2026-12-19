import { describe, expect, it } from "vitest";
import {
  calculateDetailedMetrics,
  calculatePerformanceMetrics,
  criterionFromRates,
  dPrimeFromRates,
  estimateSdt,
  evaluateDecision,
  inverseNormalCdf,
  logLinearRate,
  normalCdf,
  theoreticalRates,
} from "@/lib/scoring";
import { makeLibrary, makeResult } from "./helpers";

function expectNoNaN(obj: object) {
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === "number") expect(Number.isFinite(v), `${k} should be finite`).toBe(true);
  }
}

describe("normal distribution", () => {
  it("inverts the CDF accurately", () => {
    expect(inverseNormalCdf(0.5)).toBeCloseTo(0, 8);
    expect(inverseNormalCdf(0.975)).toBeCloseTo(1.959964, 5);
    expect(inverseNormalCdf(0.8)).toBeCloseTo(0.841621, 5);
    expect(inverseNormalCdf(0.001)).toBeCloseTo(-3.090232, 5);
    expect(normalCdf(1.959964)).toBeCloseTo(0.975, 5);
  });
  it("returns null outside (0,1)", () => {
    for (const p of [0, 1, -0.1, 1.2, NaN, Infinity]) expect(inverseNormalCdf(p)).toBeNull();
  });
});

describe("SDT formulas", () => {
  it("matches textbook values", () => {
    expect(dPrimeFromRates(0.8, 0.2)).toBeCloseTo(1.683, 3);
    expect(criterionFromRates(0.8, 0.2)).toBeCloseTo(0, 8);
    expect(dPrimeFromRates(0.93, 0.5)).toBeCloseTo(1.476, 3);
    expect(criterionFromRates(0.93, 0.5)).toBeCloseTo(-0.738, 3);
  });
  it("applies the log-linear correction", () => {
    expect(logLinearRate(5, 5)).toBeCloseTo(5.5 / 6);
    expect(logLinearRate(0, 5)).toBeCloseTo(0.5 / 6);
    expect(logLinearRate(0, 0)).toBeNull();
    expect(logLinearRate(6, 5)).toBeNull();
  });
  it("keeps extreme rates finite", () => {
    const est = estimateSdt({ hits: 10, misses: 0, falseAlarms: 0, correctRejections: 10 });
    expect(est.hitRate).toBe(1);
    expect(est.falseAlarmRate).toBe(0);
    expect(est.dPrime).not.toBeNull();
    expect(Number.isFinite(est.dPrime as number)).toBe(true);
    expect(est.criterion).toBeCloseTo(0, 8);
  });
  it("requires both categories for discrimination metrics", () => {
    const est = estimateSdt({ hits: 5, misses: 0, falseAlarms: 0, correctRejections: 0 });
    expect(est.hitRate).toBe(1);
    expect(est.falseAlarmRate).toBeNull();
    expect(est.dPrime).toBeNull();
    expect(est.criterion).toBeNull();
  });
  it("theoretical model is consistent", () => {
    const t = theoreticalRates(2, 1);
    expect(t.hitRate).toBeCloseTo(0.8413, 3);
    expect(t.falseAlarmRate).toBeCloseTo(0.1587, 3);
    expect(dPrimeFromRates(t.hitRate, t.falseAlarmRate)).toBeCloseTo(2, 2);
    expect(t.criterion).toBeCloseTo(0, 8);
  });
});

describe("evaluateDecision", () => {
  it("classifies outcomes and safety separately", () => {
    expect(evaluateDecision(true, "suspicious")).toEqual({ outcome: "hit", correct: true, safe: true });
    expect(evaluateDecision(true, "legitimate")).toEqual({ outcome: "miss", correct: false, safe: false });
    expect(evaluateDecision(false, "suspicious")).toEqual({ outcome: "false-alarm", correct: false, safe: true });
    expect(evaluateDecision(false, "legitimate")).toEqual({ outcome: "correct-rejection", correct: true, safe: true });
    expect(evaluateDecision(true, "verify").outcome).toBe("unresolved");
  });
});

describe("calculatePerformanceMetrics", () => {
  const { fraud, legit, all } = makeLibrary(5);

  it("handles an empty dataset with nulls", () => {
    const m = calculatePerformanceMetrics([], all);
    expect(m.totalAttempts).toBe(0);
    expect(m.accuracy).toBeNull();
    expect(m.hitRate).toBeNull();
    expect(m.falseAlarmRate).toBeNull();
    expect(m.balancedAccuracy).toBeNull();
    expect(m.averageConfidence).toBeNull();
    expect(m.signalDetectionDPrime).toBeNull();
    expect(m.responseBias).toBeNull();
  });

  it("perfect classification", () => {
    const results = [...fraud.map((s) => makeResult(s.id, "suspicious")), ...legit.map((s) => makeResult(s.id, "legitimate"))];
    const m = calculatePerformanceMetrics(results, all);
    expect(m.accuracy).toBe(1);
    expect(m.hitRate).toBe(1);
    expect(m.falseAlarmRate).toBe(0);
    expect(m.balancedAccuracy).toBe(1);
    expect(m.signalDetectionDPrime as number).toBeGreaterThan(1.5);
    expect(m.responseBias).toBeCloseTo(0, 8);
    expectNoNaN(m);
  });

  it("all incorrect classifications", () => {
    const results = [...fraud.map((s) => makeResult(s.id, "legitimate")), ...legit.map((s) => makeResult(s.id, "suspicious"))];
    const m = calculatePerformanceMetrics(results, all);
    expect(m.accuracy).toBe(0);
    expect(m.balancedAccuracy).toBe(0);
    expect(m.signalDetectionDPrime as number).toBeLessThan(-1.5);
    expectNoNaN(m);
  });

  it("all suspicious: perfect hits but no discrimination", () => {
    const results = all.map((s) => makeResult(s.id, "suspicious"));
    const m = calculatePerformanceMetrics(results, all);
    expect(m.hitRate).toBe(1);
    expect(m.falseAlarmRate).toBe(1);
    expect(m.balancedAccuracy).toBe(0.5);
    expect(m.signalDetectionDPrime).toBeCloseTo(0, 8);
    expect(m.responseBias as number).toBeLessThan(0);
  });

  it("all legitimate: no hits, no false alarms, no discrimination", () => {
    const results = all.map((s) => makeResult(s.id, "legitimate"));
    const m = calculatePerformanceMetrics(results, all);
    expect(m.hitRate).toBe(0);
    expect(m.falseAlarmRate).toBe(0);
    expect(m.balancedAccuracy).toBe(0.5);
    expect(m.signalDetectionDPrime).toBeCloseTo(0, 8);
    expect(m.responseBias as number).toBeGreaterThan(0);
  });

  it("balanced mixed results", () => {
    // 4/5 hits, 1/5 false alarms
    const results = [
      ...fraud.map((s, i) => makeResult(s.id, i < 4 ? "suspicious" : "legitimate")),
      ...legit.map((s, i) => makeResult(s.id, i < 1 ? "suspicious" : "legitimate")),
    ];
    const m = calculatePerformanceMetrics(results, all);
    expect(m.accuracy).toBeCloseTo(0.8);
    expect(m.hitRate).toBeCloseTo(0.8);
    expect(m.falseAlarmRate).toBeCloseTo(0.2);
    expect(m.balancedAccuracy).toBeCloseTo(0.8);
    // corrected rates (4.5/6, 1.5/6) → d′ = 2·Z(0.75)
    expect(m.signalDetectionDPrime).toBeCloseTo(2 * 0.6745, 3);
    expect(m.responseBias).toBeCloseTo(0, 8);
  });

  it("ignores results referencing missing scenarios", () => {
    const results = [makeResult("does-not-exist", "suspicious"), makeResult(fraud[0]!.id, "suspicious")];
    const m = calculatePerformanceMetrics(results, all);
    expect(m.totalAttempts).toBe(1);
    expect(m.accuracy).toBe(1);
  });

  it("excludes invalid confidence values from averages", () => {
    const results = [
      makeResult(fraud[0]!.id, "suspicious", { confidence: 0.6 }),
      makeResult(fraud[1]!.id, "suspicious", { confidence: 1.0 }),
      makeResult(fraud[2]!.id, "suspicious", { confidence: NaN }),
      makeResult(fraud[3]!.id, "suspicious", { confidence: 7 }),
      makeResult(fraud[4]!.id, "suspicious", { confidence: -1 }),
    ];
    const m = calculatePerformanceMetrics(results, all);
    expect(m.averageConfidence).toBeCloseTo(0.8);
    expect(m.totalAttempts).toBe(5);
  });

  it("does not score unresolved verify decisions as right or wrong", () => {
    const results = [makeResult(fraud[0]!.id, "verify"), makeResult(legit[0]!.id, "legitimate")];
    const m = calculatePerformanceMetrics(results, all);
    expect(m.totalAttempts).toBe(2);
    expect(m.accuracy).toBe(1);
    expect(m.hitRate).toBeNull();
  });
});

describe("calculateDetailedMetrics", () => {
  const { fraud, legit, all } = makeLibrary(3);
  it("tracks safe verification behavior separately from accuracy", () => {
    const results = [
      makeResult(fraud[0]!.id, "suspicious", { verified: true }),
      makeResult(fraud[1]!.id, "legitimate"), // unsafe miss
      makeResult(legit[0]!.id, "suspicious", { verified: true }), // false alarm, still safe
      makeResult(legit[1]!.id, "legitimate"),
    ];
    const m = calculateDetailedMetrics(results, all);
    expect(m.verificationRate).toBeCloseTo(0.5);
    expect(m.safeBehaviorRate).toBeCloseTo(0.75);
    expect(m.safeOnFraudRate).toBeCloseTo(0.5);
    expect(m.accuracy).toBeCloseTo(0.5);
    expect(m.truePositiveRate).toBeCloseTo(0.5);
    expect(m.falseNegativeRate).toBeCloseTo(0.5);
    expect(m.trueNegativeRate).toBeCloseTo(0.5);
    expect(m.sdtIsStable).toBe(false);
    expect(m.calibrationGap).toBeNull(); // < 5 attempts
  });
  it("computes calibration bins", () => {
    const results = [
      makeResult(fraud[0]!.id, "suspicious", { confidence: 0.95 }),
      makeResult(fraud[1]!.id, "legitimate", { confidence: 0.95 }),
      makeResult(fraud[2]!.id, "suspicious", { confidence: 0.5 }),
      makeResult(legit[0]!.id, "legitimate", { confidence: 0.8 }),
      makeResult(legit[1]!.id, "legitimate", { confidence: 0.8 }),
    ];
    const m = calculateDetailedMetrics(results, all);
    const top = m.calibration[m.calibration.length - 1]!;
    expect(top.count).toBe(2);
    expect(top.accuracy).toBe(0.5);
    expect(m.calibration.reduce((a, b) => a + b.count, 0)).toBe(5);
    expect(m.calibrationGap).toBeCloseTo((0.95 + 0.95 + 0.5 + 0.8 + 0.8) / 5 - 0.8);
  });
});
