/**
 * Central configuration for HumanFirewall's scoring and learning algorithms.
 *
 * Every threshold used by lib/scoring and lib/learning lives here, with the
 * reasoning behind it. These are transparent, hand-chosen defaults for v0.1 —
 * NOT empirically fitted values. Changing them changes user-facing results, so
 * note the change in docs/ARCHITECTURE.md.
 */
export const ALGORITHM_CONFIG = {
  profileVersion: 1,

  scoring: {
    /**
     * Log-linear correction (Hautus, 1995): add 0.5 to hit/false-alarm counts and
     * 1 to each category's trial count before computing rates used in d′ and c.
     * Keeps Z() finite when observed rates are 0 or 1.
     */
    logLinearCountAdjustment: 0.5,
    logLinearTrialAdjustment: 1,
    /** Minimum trials in EACH category (legitimate and fraudulent) before d′ and c are reported. */
    minTrialsPerCategoryForSdt: 1,
    /** Below this many trials per category, the UI labels SDT estimates as "very unstable". */
    stableTrialsPerCategory: 10,
    /** Minimum total resolved attempts before reporting overall calibration. */
    minAttemptsForCalibration: 5,
    /** Confidence bins (lower-inclusive) for calibration analysis. Last bin includes 1.0. */
    calibrationBinEdges: [0, 0.6, 0.75, 0.9, 1.0001] as const,
  },

  learning: {
    /** A skill with fewer attempts than this is "emerging" — too few observations to judge. */
    minAttemptsForSkillEstimate: 3,
    /** Observed proficiency strictly below this (with enough attempts) marks a skill as "needs practice". */
    weakSkillThreshold: 0.6,
    /** Observed proficiency at or above this (with enough attempts) marks a skill as "strong". */
    strongSkillThreshold: 0.85,
    /** Maximum lesson recommendations returned. */
    maxLessonRecommendations: 3,
    /** Number of scenarios in a standard training session. */
    sessionLength: 10,
    /**
     * Recommendation priorities are ordinal tiers (higher first), not probabilities:
     * a missed scenario's lesson > weak skill > unassessed skill > general next lesson.
     */
    priority: {
      missedScenarioLesson: 4,
      weakSkill: 3,
      unassessedSkill: 2,
      reinforcement: 1,
    },
    /** How many of the most recent results count as "recent misses" for lesson recommendations. */
    recentWindow: 10,
  },

  gamification: {
    baseXp: 100,
    falseAlarmPenaltyXp: 25,
    multiplierAtStreak: { standard: 1, boost: 1.5, max: 2 },
    streakThresholds: { boost: 3, max: 5 },
    ranks: [
      { name: "Mailroom Intern", minXp: 0 },
      { name: "Inbox Inspector", minXp: 300 },
      { name: "Threat Analyst", minXp: 700 },
      { name: "Red Team Watcher", minXp: 1_200 },
      { name: "Zero-Trust Legend", minXp: 2_000 },
    ],
    badges: {
      eagleEyePhishingStreak: 3,
      skepticLegitimateStreak: 5,
      streakMaster: 5,
    },
  },
} as const;

export type AlgorithmConfig = typeof ALGORITHM_CONFIG;
