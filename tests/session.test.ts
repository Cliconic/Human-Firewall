import { describe, expect, it } from "vitest";
import { createSession, selectSessionScenarios, sessionProgress, sessionReducer } from "@/lib/simulation";
import { createInitialLearningProfile, updateLearningProfile } from "@/lib/learning";
import { allScenarios } from "@/data/scenarios";
import { makeResult } from "./helpers";

describe("selectSessionScenarios", () => {
  it("returns a balanced session of the requested length without duplicates", () => {
    for (const seed of [1, 2, 3, 42, 999]) {
      const s = selectSessionScenarios(allScenarios, createInitialLearningProfile(), 10, seed);
      expect(s).toHaveLength(10);
      expect(new Set(s.map((x) => x.id)).size).toBe(10);
      const fraud = s.filter((x) => x.isFraudulent).length;
      expect(fraud).toBe(5);
    }
  });

  it("is reproducible for a seed and varies across seeds", () => {
    const a = selectSessionScenarios(allScenarios, createInitialLearningProfile(), 10, 7).map((s) => s.id);
    const b = selectSessionScenarios(allScenarios, createInitialLearningProfile(), 10, 7).map((s) => s.id);
    const c = selectSessionScenarios(allScenarios, createInitialLearningProfile(), 10, 8).map((s) => s.id);
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
  });

  it("orders sessions into ascending difficulty bands", () => {
    const s = selectSessionScenarios(allScenarios, createInitialLearningProfile(), 10, 3);
    const band = (d: number) => (d <= 2 ? 0 : d === 3 ? 1 : 2);
    for (let i = 1; i < s.length; i++) expect(band(s[i]!.difficulty)).toBeGreaterThanOrEqual(band(s[i - 1]!.difficulty));
  });

  it("prefers unseen scenarios", () => {
    let p = createInitialLearningProfile();
    const first = selectSessionScenarios(allScenarios, p, 8, 11);
    for (const s of first) p = updateLearningProfile(p, makeResult(s.id, s.isFraudulent ? "suspicious" : "legitimate"), s);
    const second = selectSessionScenarios(allScenarios, p, 8, 12);
    const overlap = second.filter((s) => first.some((f) => f.id === s.id));
    expect(overlap).toHaveLength(0);
  });

  it("handles edge-case lengths", () => {
    expect(selectSessionScenarios(allScenarios, createInitialLearningProfile(), 0, 1)).toEqual([]);
    expect(selectSessionScenarios(allScenarios, createInitialLearningProfile(), 999, 1)).toHaveLength(allScenarios.length);
  });
});

describe("sessionReducer", () => {
  const scenario = allScenarios.find((s) => s.id === "director-gift-cards")!;
  const decide = (contactId: string | null = scenario.debrief.verificationOutcome.contactId) => ({
    type: "decide" as const,
    scenarioId: scenario.id,
    scenario,
    decision: "suspicious" as const,
    confidence: 0.8,
    reasonTags: ["sender"],
    verificationContactId: contactId,
    scenarioVersion: scenario.version,
    at: 5000,
    completedAt: "2026-01-01T00:00:05.000Z",
  });

  it("records a full decision lifecycle with independent verification", () => {
    let st = createSession([scenario.id, "other"], new Date(0));
    st = sessionReducer(st, { type: "open", scenarioId: scenario.id, at: 1000 });
    st = sessionReducer(st, { type: "log", scenarioId: scenario.id, action: "expand-sender" });
    st = sessionReducer(st, { type: "verify", scenarioId: scenario.id, contactId: "it-helpdesk" });
    st = sessionReducer(st, { type: "verify", scenarioId: scenario.id, contactId: "priya-natarajan" });
    st = sessionReducer(st, decide());
    const m = st.messages[scenario.id]!;
    expect(m.result!.correct).toBe(true);
    expect(m.result!.responseTimeMs).toBe(4000);
    expect(m.result!.decisionDetails.verifiedIndependently).toBe(true);
    expect(m.result!.actionsTaken).toEqual(["open", "expand-sender", "verify:it-helpdesk", "verify:priya-natarajan", "decide:suspicious"]);
    expect(m.folder).toBe("reported");
    expect(sessionProgress(st)).toEqual({ done: 1, total: 2 });
    // decisions are final
    const again = sessionReducer(st, { ...decide(), decision: "legitimate" });
    expect(again.messages[scenario.id]!.result!.decisionDetails.decision).toBe("suspicious");
  });

  it("only counts verification through the relevant trusted contact", () => {
    let st = createSession([scenario.id]);
    st = sessionReducer(st, { type: "open", scenarioId: scenario.id, at: 0 });
    st = sessionReducer(st, { type: "verify", scenarioId: scenario.id, contactId: "library" });
    st = sessionReducer(st, decide());
    expect(st.messages[scenario.id]!.result!.decisionDetails.verifiedIndependently).toBe(false);
  });
});
