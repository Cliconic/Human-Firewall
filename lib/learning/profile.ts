import type { DetailedSimulationResult, LearningProfile, Scenario, SkillPerformance } from "@/lib/types";
import { evaluateDecision, isValidConfidence } from "@/lib/scoring/outcome";
import { ALGORITHM_CONFIG } from "./config";
import { SKILL_TAGS, isSkillTag } from "./skills";

export function createInitialSkills(): SkillPerformance[] {
  return SKILL_TAGS.map((skillId) => ({
    skillId,
    attempts: 0,
    correctAttempts: 0,
    proficiency: 0,
    confidence: null,
    lastPracticedAt: null,
  }));
}

export function createInitialLearningProfile(now: string = new Date().toISOString()): LearningProfile {
  return {
    version: ALGORITHM_CONFIG.profileVersion,
    totalScenarios: 0,
    correctScenarios: 0,
    skills: createInitialSkills(),
    completedLessonIds: [],
    simulationHistory: [],
    updatedAt: now,
  };
}

function isDuplicate(profile: LearningProfile, result: DetailedSimulationResult): boolean {
  return profile.simulationHistory.some(
    (r) => r.scenarioId === result.scenarioId && r.completedAt === result.completedAt,
  );
}

/**
 * Return a NEW profile that incorporates one completed scenario. Pure and idempotent:
 * applying the same result twice (same scenarioId + completedAt) has no further effect.
 *
 * Skill scoring (v0.1) is plain observed performance: every valid skill tag on the
 * scenario receives one attempt, and one correct attempt if the final classification
 * was right. proficiency = correctAttempts / attempts. Unresolved ("verify" with no
 * final classification) results are kept in history but don't affect skill scores.
 *
 * Limitation: tags are credited equally, so a miss on a multi-skill scenario counts
 * against every tagged skill even if only one cue was overlooked. Small samples are
 * noisy; see getSkillStatus for how the UI avoids over-interpreting them.
 */
export function updateLearningProfile(
  profile: LearningProfile,
  result: DetailedSimulationResult,
  scenario: Scenario,
): LearningProfile {
  if (result.scenarioId !== scenario.id || isDuplicate(profile, result)) return profile;

  const evaluation = evaluateDecision(scenario.isFraudulent, result.decisionDetails.decision);
  const resolved = evaluation.outcome !== "unresolved";
  const tags = new Set(scenario.skillTags.filter(isSkillTag));

  const skills = profile.skills.map((skill) => {
    if (!resolved || !tags.has(skill.skillId)) return skill;
    const attempts = skill.attempts + 1;
    const correctAttempts = skill.correctAttempts + (evaluation.correct ? 1 : 0);
    // Running mean of confidence. Invalid confidence leaves the mean unchanged.
    const confidence = isValidConfidence(result.confidence)
      ? skill.confidence === null
        ? result.confidence
        : skill.confidence + (result.confidence - skill.confidence) / attempts
      : skill.confidence;
    return {
      ...skill,
      attempts,
      correctAttempts,
      proficiency: correctAttempts / attempts,
      confidence,
      lastPracticedAt: result.completedAt,
    };
  });

  return {
    ...profile,
    totalScenarios: profile.totalScenarios + 1,
    correctScenarios: profile.correctScenarios + (evaluation.correct ? 1 : 0),
    skills,
    simulationHistory: [...profile.simulationHistory, { ...result, correct: evaluation.correct }],
    updatedAt: result.completedAt,
  };
}

export function markLessonComplete(profile: LearningProfile, lessonId: string, now = new Date().toISOString()): LearningProfile {
  if (profile.completedLessonIds.includes(lessonId)) return profile;
  return { ...profile, completedLessonIds: [...profile.completedLessonIds, lessonId], updatedAt: now };
}

export function markLessonIncomplete(profile: LearningProfile, lessonId: string, now = new Date().toISOString()): LearningProfile {
  if (!profile.completedLessonIds.includes(lessonId)) return profile;
  return { ...profile, completedLessonIds: profile.completedLessonIds.filter((id) => id !== lessonId), updatedAt: now };
}
