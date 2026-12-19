import { describe, expect, it } from "vitest";
import {
  createInitialLearningProfile,
  getSkillStatus,
  markLessonComplete,
  recommendLessons,
  recommendNextScenarios,
  updateLearningProfile,
  SKILL_TAGS,
} from "@/lib/learning";
import { lessons } from "@/data/lessons";
import { allScenarios } from "@/data/scenarios";
import type { LearningProfile } from "@/lib/types";
import { makeResult, makeScenario } from "./helpers";

function apply(profile: LearningProfile, entries: [ReturnType<typeof makeScenario>, "legitimate" | "suspicious"][]) {
  return entries.reduce((p, [s, d]) => updateLearningProfile(p, makeResult(s.id, d), s), profile);
}

describe("createInitialLearningProfile", () => {
  it("starts empty with every skill unassessed", () => {
    const p = createInitialLearningProfile("2026-01-01T00:00:00.000Z");
    expect(p.totalScenarios).toBe(0);
    expect(p.simulationHistory).toEqual([]);
    expect(p.skills.map((s) => s.skillId)).toEqual([...SKILL_TAGS]);
    for (const s of p.skills) {
      expect(s.attempts).toBe(0);
      expect(s.confidence).toBeNull();
      expect(getSkillStatus(s)).toBe("unassessed");
    }
  });
});

describe("updateLearningProfile", () => {
  const fraud = makeScenario("f1", true, ["link-inspection", "urgency"]);
  const legit = makeScenario("l1", false, ["context-evaluation"]);

  it("updates totals and the tagged skills only", () => {
    const p0 = createInitialLearningProfile();
    const p1 = updateLearningProfile(p0, makeResult("f1", "suspicious", { confidence: 0.9 }), fraud);
    expect(p1).not.toBe(p0);
    expect(p0.totalScenarios).toBe(0); // immutability
    expect(p1.totalScenarios).toBe(1);
    expect(p1.correctScenarios).toBe(1);
    const link = p1.skills.find((s) => s.skillId === "link-inspection")!;
    expect(link.attempts).toBe(1);
    expect(link.correctAttempts).toBe(1);
    expect(link.proficiency).toBe(1);
    expect(link.confidence).toBeCloseTo(0.9);
    expect(p1.skills.find((s) => s.skillId === "authority")!.attempts).toBe(0);
    expect(p1.simulationHistory[0]!.correct).toBe(true);
  });

  it("computes proficiency as observed proportion correct and running mean confidence", () => {
    let p = createInitialLearningProfile();
    p = updateLearningProfile(p, makeResult("f1", "suspicious", { confidence: 1 }), fraud);
    p = updateLearningProfile(p, makeResult("f1", "legitimate", { confidence: 0.5 }), fraud);
    const link = p.skills.find((s) => s.skillId === "link-inspection")!;
    expect(link.attempts).toBe(2);
    expect(link.proficiency).toBe(0.5);
    expect(link.confidence).toBeCloseTo(0.75);
  });

  it("is idempotent for the same result", () => {
    const r = makeResult("l1", "legitimate");
    const p1 = updateLearningProfile(createInitialLearningProfile(), r, legit);
    const p2 = updateLearningProfile(p1, r, legit);
    expect(p2).toBe(p1);
  });

  it("ignores mismatched scenario and does not score unresolved results", () => {
    const p0 = createInitialLearningProfile();
    expect(updateLearningProfile(p0, makeResult("other", "suspicious"), fraud)).toBe(p0);
    const p1 = updateLearningProfile(p0, makeResult("f1", "verify"), fraud);
    expect(p1.totalScenarios).toBe(1);
    expect(p1.skills.find((s) => s.skillId === "link-inspection")!.attempts).toBe(0);
  });

  it("distinguishes emerging, weak and strong skills", () => {
    const tag = ["sender-verification"];
    const fs = [0, 1, 2, 3].map((i) => makeScenario(`s${i}`, true, tag));
    let p = apply(createInitialLearningProfile(), [[fs[0]!, "legitimate"]]);
    expect(getSkillStatus(p.skills.find((s) => s.skillId === "sender-verification")!)).toBe("emerging");
    p = apply(p, [[fs[1]!, "legitimate"], [fs[2]!, "suspicious"]]);
    expect(getSkillStatus(p.skills.find((s) => s.skillId === "sender-verification")!)).toBe("needs-practice");
    const strong = apply(createInitialLearningProfile(), fs.map((s) => [s, "suspicious"] as [typeof s, "suspicious"]));
    expect(getSkillStatus(strong.skills.find((s) => s.skillId === "sender-verification")!)).toBe("strong");
  });
});

describe("recommendLessons", () => {
  it("recommends beginner starting points for an empty profile", () => {
    const recs = recommendLessons(createInitialLearningProfile(), lessons, allScenarios);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.length).toBeLessThanOrEqual(3);
    const first = lessons.find((l) => l.id === recs[0]!.targetId)!;
    expect(first.difficulty).toBe("beginner");
    for (const r of recs) expect(r.reason.length).toBeGreaterThan(10);
  });

  it("prioritizes lessons linked to missed scenarios", () => {
    const missed = allScenarios.find((s) => s.id === "benefits-portal-subdomain")!;
    const p = updateLearningProfile(createInitialLearningProfile(), makeResult(missed.id, "legitimate"), missed);
    const recs = recommendLessons(p, lessons, allScenarios);
    expect(missed.recommendedLessonIds).toContain(recs[0]!.targetId);
    expect(recs[0]!.priority).toBe(4);
  });

  it("never recommends completed lessons", () => {
    let p = createInitialLearningProfile();
    for (const l of lessons.slice(0, lessons.length - 1)) p = markLessonComplete(p, l.id);
    const recs = recommendLessons(p, lessons, allScenarios);
    expect(recs.map((r) => r.targetId)).toEqual([lessons[lessons.length - 1]!.id]);
    for (const l of lessons) p = markLessonComplete(p, l.id);
    expect(recommendLessons(p, lessons, allScenarios)).toEqual([]);
  });

  it("only returns existing lesson IDs, ranked by priority", () => {
    const ids = new Set(lessons.map((l) => l.id));
    const recs = recommendLessons(createInitialLearningProfile(), lessons, allScenarios);
    for (const r of recs) expect(ids.has(r.targetId)).toBe(true);
    for (let i = 1; i < recs.length; i++) expect(recs[i - 1]!.priority).toBeGreaterThanOrEqual(recs[i]!.priority);
  });
});

describe("recommendNextScenarios", () => {
  it("handles empty input and invalid limits", () => {
    expect(recommendNextScenarios(createInitialLearningProfile(), [], 5)).toEqual([]);
    expect(recommendNextScenarios(createInitialLearningProfile(), allScenarios, 0)).toEqual([]);
  });

  it("excludes correctly answered scenarios and offers missed ones for reinforcement", () => {
    const right = allScenarios[0]!;
    const wrong = allScenarios[1]!;
    let p = createInitialLearningProfile();
    p = updateLearningProfile(p, makeResult(right.id, right.isFraudulent ? "suspicious" : "legitimate"), right);
    p = updateLearningProfile(p, makeResult(wrong.id, wrong.isFraudulent ? "legitimate" : "suspicious"), wrong);
    const recs = recommendNextScenarios(p, allScenarios, allScenarios.length);
    const ids = recs.map((r) => r.targetId);
    expect(ids).not.toContain(right.id);
    expect(ids).toContain(wrong.id);
    // Unseen scenarios targeting weaker/unassessed skills come first
    expect(ids[0]).not.toBe(wrong.id);
  });

  it("prioritizes scenarios targeting weak skills", () => {
    const weakTag = "authority";
    const seen = [0, 1, 2].map((i) => makeScenario(`a${i}`, true, [weakTag]));
    const candidates = [makeScenario("x-weak", true, [weakTag]), makeScenario("x-other", false, ["context-evaluation"])];
    let p = createInitialLearningProfile();
    for (const s of seen) p = updateLearningProfile(p, makeResult(s.id, "legitimate"), s);
    const recs = recommendNextScenarios(p, [...seen, ...candidates], 2);
    expect(recs[0]!.targetId).toBe("x-weak");
    expect(recs[0]!.priority).toBe(3);
  });
});
