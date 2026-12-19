import type { GamificationProgress, SpecialtyBadgeId, UserDecision } from "@/lib/types";
import { ALGORITHM_CONFIG } from "@/lib/learning/config";

export const INITIAL_GAMIFICATION_PROGRESS: GamificationProgress = {
  totalXp: 0,
  streak: 0,
  bestStreak: 0,
  unlockedBadges: [],
  phishingStreak: 0,
  legitimateStreak: 0,
};

export const SPECIALTY_BADGES: { id: SpecialtyBadgeId; label: string; description: string }[] = [
  { id: "eagle-eye", label: "Eagle Eye", description: "Correctly identify 3 phishing emails in a row." },
  { id: "skeptic", label: "Skeptic", description: "Correctly pass 5 legitimate emails without a false alarm." },
  { id: "streak-master", label: "Streak Master", description: "Reach a 5-answer correct streak." },
  { id: "zero-trust-god", label: "Zero-Trust God", description: "Finish a 10-email Impossible round with 10/10 correct." },
  { id: "survived-the-gauntlet", label: "Survived the Gauntlet", description: "Finish a 10-email Impossible round with at least 7/10 correct." },
];

export function getClearanceRank(xp: number) {
  const ranks = ALGORITHM_CONFIG.gamification.ranks;
  let index = 0;
  for (let i = 1; i < ranks.length; i += 1) {
    if (xp >= ranks[i]!.minXp) index = i;
    else break;
  }
  const current = ranks[index]!;
  const next = ranks[index + 1] ?? null;
  return {
    ...current,
    next,
    progress: next ? Math.max(0, Math.min(1, (xp - current.minXp) / (next.minXp - current.minXp))) : 1,
  };
}

export function streakMultiplier(streak: number): number {
  const config = ALGORITHM_CONFIG.gamification;
  if (streak >= config.streakThresholds.max) return config.multiplierAtStreak.max;
  if (streak >= config.streakThresholds.boost) return config.multiplierAtStreak.boost;
  return config.multiplierAtStreak.standard;
}

export function awardDecision(
  progress: GamificationProgress,
  scenarioIsPhishing: boolean,
  decision: UserDecision,
  correct: boolean,
  difficulty: "standard" | "impossible" = "standard",
): {
  progress: GamificationProgress;
  xpDelta: number;
  multiplier: number;
  falseAlarm: boolean;
  rankUp: string | null;
  newlyUnlockedBadges: SpecialtyBadgeId[];
} {
  const falseAlarm = !scenarioIsPhishing && decision === "suspicious";
  const oldRank = getClearanceRank(progress.totalXp);
  if (!correct) {
    const penalty = difficulty === "impossible" ? 50 : falseAlarm ? ALGORITHM_CONFIG.gamification.falseAlarmPenaltyXp : 0;
    const next: GamificationProgress = {
      ...progress,
      totalXp: Math.max(0, progress.totalXp - penalty),
      streak: 0,
      phishingStreak: 0,
      legitimateStreak: 0,
    };
    return {
      progress: next,
      xpDelta: -penalty,
      multiplier: 1,
      falseAlarm,
      rankUp: null,
      newlyUnlockedBadges: [],
    };
  }

  const streak = progress.streak + 1;
  const multiplier = streakMultiplier(streak);
  const xpDelta = Math.round(ALGORITHM_CONFIG.gamification.baseXp * multiplier * (difficulty === "impossible" ? 2 : 1));
  const phishingStreak = scenarioIsPhishing ? progress.phishingStreak + 1 : 0;
  const legitimateStreak = scenarioIsPhishing ? 0 : progress.legitimateStreak + 1;
  const unlocked = new Set(progress.unlockedBadges);
  const before = new Set(unlocked);
  const thresholds = ALGORITHM_CONFIG.gamification.badges;
  if (phishingStreak >= thresholds.eagleEyePhishingStreak) unlocked.add("eagle-eye");
  if (legitimateStreak >= thresholds.skepticLegitimateStreak) unlocked.add("skeptic");
  if (streak >= thresholds.streakMaster) unlocked.add("streak-master");
  const unlockedBadges = [...unlocked];
  const newlyUnlockedBadges = unlockedBadges.filter((badge) => !before.has(badge));
  const next = {
    ...progress,
    totalXp: progress.totalXp + xpDelta,
    streak,
    bestStreak: Math.max(progress.bestStreak, streak),
    unlockedBadges,
    phishingStreak,
    legitimateStreak,
  };
  const newRank = getClearanceRank(next.totalXp);
  return {
    progress: next,
    xpDelta,
    multiplier,
    falseAlarm: false,
    rankUp: newRank.name !== oldRank.name ? newRank.name : null,
    newlyUnlockedBadges,
  };
}
