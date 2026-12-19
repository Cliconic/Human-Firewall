import { describe, expect, it } from "vitest";
import { awardDecision, getClearanceRank, INITIAL_GAMIFICATION_PROGRESS, streakMultiplier } from "@/lib/gamification";
import type { GamificationProgress } from "@/lib/types";
import { STORAGE_KEYS, createMemoryStore, readGamificationProgress, writeGamificationProgress } from "@/lib/storage";

describe("gamification rewards", () => {
  it("awards base and streak-multiplied XP, then resets the streak on a miss", () => {
    let state = INITIAL_GAMIFICATION_PROGRESS;
    const xp = [1, 2, 3, 4, 5].map(() => {
      const award = awardDecision(state, true, "suspicious", true);
      state = award.progress;
      return award.xpDelta;
    });
    expect(xp).toEqual([100, 100, 150, 150, 200]);
    expect(state.bestStreak).toBe(5);
    expect(state.unlockedBadges).toEqual(["eagle-eye", "streak-master"]);

    const miss = awardDecision(state, true, "legitimate", false);
    expect(miss.progress.streak).toBe(0);
    expect(miss.multiplier).toBe(1);
  });

  it("penalizes false alarms without taking XP below zero", () => {
    const first = awardDecision(INITIAL_GAMIFICATION_PROGRESS, false, "suspicious", false);
    expect(first.falseAlarm).toBe(true);
    expect(first.xpDelta).toBe(-25);
    expect(first.progress.totalXp).toBe(0);
    const withXp = { ...INITIAL_GAMIFICATION_PROGRESS, totalXp: 40, streak: 2, bestStreak: 2 };
    expect(awardDecision(withXp, false, "suspicious", false).progress.totalXp).toBe(15);
  });

  it("unlocks the legitimate streak badge and reports rank-ups", () => {
    let state = INITIAL_GAMIFICATION_PROGRESS;
    let rankUp: string | null = null;
    for (let i = 0; i < 5; i += 1) {
      const award = awardDecision(state, false, "legitimate", true);
      state = award.progress;
      rankUp = award.rankUp ?? rankUp;
    }
    expect(state.unlockedBadges).toContain("skeptic");
    expect(rankUp).toBe("Threat Analyst");
    expect(getClearanceRank(700).name).toBe("Threat Analyst");
    expect(getClearanceRank(3_000).progress).toBe(1);
  });

  it("uses the requested multiplier boundaries", () => {
    expect([1, 2, 3, 4, 5].map(streakMultiplier)).toEqual([1, 1, 1.5, 1.5, 2]);
  });
});

describe("gamification persistence", () => {
  it("round-trips reward progress through the versioned local store", () => {
    const store = createMemoryStore();
    const progress: GamificationProgress = { ...INITIAL_GAMIFICATION_PROGRESS, totalXp: 450, streak: 3, bestStreak: 5, unlockedBadges: ["eagle-eye"] };
    expect(readGamificationProgress(store)).toEqual(INITIAL_GAMIFICATION_PROGRESS);
    writeGamificationProgress(progress, store);
    expect(readGamificationProgress(store)).toEqual(progress);
    expect(store.getItem(STORAGE_KEYS.gamification)).not.toBeNull();
  });
});
