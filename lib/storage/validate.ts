import type {
  DetailedSimulationResult,
  GamificationProgress,
  LearningProfile,
  SkillPerformance,
  SpecialtyBadgeId,
  UserPreferences,
} from "@/lib/types";
import { isSkillTag } from "@/lib/learning/skills";
import type { SessionState, MessageState } from "@/lib/simulation/session";

/**
 * Hand-written runtime validators for everything read back from localStorage.
 * Stored data can be stale, edited by hand, or written by an older version, so
 * nothing is trusted until it passes these checks.
 */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isStr = (v: unknown): v is string => typeof v === "string";
const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const isNonNegInt = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0;
const isUnit = (v: unknown): v is number => isNum(v) && v >= 0 && v <= 1;
const isStrArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr);

export function isValidResult(v: unknown): v is DetailedSimulationResult {
  if (!isObj(v)) return false;
  const d = v.decisionDetails;
  return (
    isStr(v.scenarioId) &&
    typeof v.correct === "boolean" &&
    isUnit(v.confidence) &&
    isNum(v.responseTimeMs) &&
    v.responseTimeMs >= 0 &&
    isStrArray(v.actionsTaken) &&
    isStr(v.completedAt) &&
    isNum(v.scenarioVersion) &&
    isObj(d) &&
    (d.decision === "legitimate" || d.decision === "suspicious" || d.decision === "verify") &&
    typeof d.verifiedIndependently === "boolean" &&
    isStrArray(d.selectedReasonTags)
  );
}

export function isValidSkill(v: unknown): v is SkillPerformance {
  return (
    isObj(v) &&
    isStr(v.skillId) &&
    isSkillTag(v.skillId) &&
    isNonNegInt(v.attempts) &&
    isNonNegInt(v.correctAttempts) &&
    (v.correctAttempts as number) <= (v.attempts as number) &&
    isUnit(v.proficiency) &&
    (v.confidence === null || isUnit(v.confidence)) &&
    (v.lastPracticedAt === null || isStr(v.lastPracticedAt))
  );
}

export function isValidProfile(v: unknown): v is LearningProfile {
  return (
    isObj(v) &&
    isNonNegInt(v.version) &&
    isNonNegInt(v.totalScenarios) &&
    isNonNegInt(v.correctScenarios) &&
    Array.isArray(v.skills) &&
    v.skills.every(isValidSkill) &&
    isStrArray(v.completedLessonIds) &&
    Array.isArray(v.simulationHistory) &&
    v.simulationHistory.every(isValidResult) &&
    isStr(v.updatedAt)
  );
}

export function isValidPreferences(v: unknown): v is UserPreferences {
  return isObj(v) && typeof v.largeText === "boolean" && typeof v.reducedMotion === "boolean";
}

const BADGES: SpecialtyBadgeId[] = ["eagle-eye", "skeptic", "streak-master", "zero-trust-god", "survived-the-gauntlet"];
export function isValidGamificationProgress(v: unknown): v is GamificationProgress {
  return (
    isObj(v) && isNonNegInt(v.totalXp) && isNonNegInt(v.streak) && isNonNegInt(v.bestStreak) &&
    v.bestStreak >= v.streak && isNonNegInt(v.phishingStreak) && isNonNegInt(v.legitimateStreak) &&
    Array.isArray(v.unlockedBadges) && v.unlockedBadges.every((badge) => BADGES.includes(badge as SpecialtyBadgeId))
  );
}

function isValidMessageState(v: unknown): v is MessageState {
  return (
    isObj(v) &&
    isStr(v.scenarioId) &&
    typeof v.read === "boolean" &&
    (v.folder === "inbox" || v.folder === "reported" || v.folder === "archived") &&
    isStrArray(v.actions) &&
    (v.openedAt === null || isNum(v.openedAt)) &&
    isStrArray(v.contactsTried) &&
    (v.result === null || isValidResult(v.result))
  );
}

export function isValidSession(v: unknown): v is SessionState {
  if (!isObj(v) || v.version !== 1 || !isStr(v.sessionId) || !isStr(v.startedAt) || !isStrArray(v.scenarioIds)) return false;
  if (!(v.completedAt === null || isStr(v.completedAt)) || !isObj(v.messages)) return false;
  const messages = v.messages;
  return v.scenarioIds.every((id) => isValidMessageState(messages[id]));
}
