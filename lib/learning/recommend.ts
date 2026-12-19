import type { LearningProfile, LearningRecommendation, Lesson, Scenario, SkillTag } from "@/lib/types";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { ALGORITHM_CONFIG } from "./config";
import { SKILL_LABELS, getSkillStatus, isSkillTag, type SkillStatus } from "./skills";

const DIFFICULTY_ORDER: Record<Lesson["difficulty"], number> = { beginner: 0, intermediate: 1, advanced: 2 };

/**
 * How much practice a skill status calls for, used only to ORDER items within a
 * priority tier (a transparent ordinal ranking, not a weighted score).
 */
const NEED_RANK: Record<SkillStatus, number> = {
  "needs-practice": 3,
  unassessed: 2,
  emerging: 2,
  developing: 1,
  strong: 0,
};

function statusMap(profile: LearningProfile): Map<SkillTag, SkillStatus> {
  return new Map(profile.skills.map((s) => [s.skillId, getSkillStatus(s)] as const));
}

function labelList(tags: SkillTag[]): string {
  const labels = tags.map((t) => SKILL_LABELS[t].label.toLowerCase());
  if (labels.length <= 1) return labels[0] ?? "";
  return `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
}

/** Scenario IDs the user misclassified among their most recent results. */
function recentMisses(profile: LearningProfile, scenarios: Scenario[]): Scenario[] {
  const byId = new Map(scenarios.map((s) => [s.id, s] as const));
  const recent = profile.simulationHistory.slice(-ALGORITHM_CONFIG.learning.recentWindow);
  const missed: Scenario[] = [];
  for (const r of recent) {
    const s = byId.get(r.scenarioId);
    if (!s) continue;
    const ev = evaluateDecision(s.isFraudulent, r.decisionDetails.decision);
    if (ev.outcome === "miss" || ev.outcome === "false-alarm") missed.push(s);
  }
  return missed;
}

/**
 * Rank unfinished lessons. Deterministic tiered rules (highest first):
 *   4 — recommended by a scenario the user recently misclassified
 *   3 — teaches a skill with enough attempts and low observed accuracy
 *   2 — teaches a skill the user hasn't practiced (or has too few attempts in)
 *   1 — everything else (reinforcement / next in curriculum)
 * Ties: more matching weak skills, then beginner-first, then curriculum order.
 *
 * `scenarios` is optional; without it, missed-scenario rules are skipped.
 */
export function recommendLessons(
  profile: LearningProfile,
  lessons: Lesson[],
  scenarios: Scenario[] = [],
): LearningRecommendation[] {
  const { priority, maxLessonRecommendations } = ALGORITHM_CONFIG.learning;
  const statuses = statusMap(profile);
  const completed = new Set(profile.completedLessonIds);
  const misses = recentMisses(profile, scenarios);

  const ranked = lessons
    .map((lesson, index) => ({ lesson, index }))
    .filter(({ lesson }) => !completed.has(lesson.id))
    .map(({ lesson, index }) => {
      const missedBy = misses.filter((s) => s.recommendedLessonIds.includes(lesson.id));
      const weak = lesson.skillTags.filter((t) => statuses.get(t) === "needs-practice");
      const unassessed = lesson.skillTags.filter((t) => {
        const st = statuses.get(t);
        return st === "unassessed" || st === "emerging";
      });

      let tier: number = priority.reinforcement;
      let reason = `Builds on your training with ${labelList(lesson.skillTags)}.`;
      if (missedBy.length > 0) {
        tier = priority.missedScenarioLesson;
        reason =
          missedBy.length === 1
            ? `You recently misjudged a message that relied on ${labelList(lesson.skillTags)}. This lesson covers the cues involved.`
            : `${missedBy.length} recent messages you misjudged relate to this lesson.`;
      } else if (weak.length > 0) {
        tier = priority.weakSkill;
        reason = `Your recent results in ${labelList(weak)} suggest this is worth more practice.`;
      } else if (unassessed.length > 0) {
        tier = priority.unassessedSkill;
        reason =
          profile.totalScenarios === 0
            ? `A good place to start: introduces ${labelList(lesson.skillTags)}.`
            : `You haven't practiced ${labelList(unassessed)} much yet.`;
      }
      return { lesson, index, tier, weakCount: weak.length, reason };
    })
    .sort(
      (a, b) =>
        b.tier - a.tier ||
        b.weakCount - a.weakCount ||
        DIFFICULTY_ORDER[a.lesson.difficulty] - DIFFICULTY_ORDER[b.lesson.difficulty] ||
        a.index - b.index,
    );

  return ranked.slice(0, maxLessonRecommendations).map((r) => ({
    type: "lesson",
    targetId: r.lesson.id,
    reason: r.reason,
    priority: r.tier,
  }));
}

/** Ordinal "need" for a scenario: highest need among its skill tags. */
export function scenarioNeed(scenario: Scenario, statuses: Map<SkillTag, SkillStatus>): number {
  let best = 0;
  for (const tag of scenario.skillTags) {
    if (!isSkillTag(tag)) continue;
    best = Math.max(best, NEED_RANK[statuses.get(tag) ?? "unassessed"]);
  }
  return best;
}

/**
 * Rank scenarios to practice next. Rules:
 *  - Unseen scenarios come first, tiered by the neediest skill they target
 *    (weak skill → 3, unassessed/emerging → 2, otherwise → 1).
 *  - Previously MISSED scenarios are eligible for reinforcement (tier 1, after unseen at the same tier).
 *  - Previously answered-correctly scenarios are not recommended.
 * Ties: higher need, unseen before retry, lower difficulty, then id (deterministic).
 */
export function recommendNextScenarios(
  profile: LearningProfile,
  scenarios: Scenario[],
  limit: number,
): LearningRecommendation[] {
  if (!Number.isFinite(limit) || limit <= 0) return [];
  const { priority } = ALGORITHM_CONFIG.learning;
  const statuses = statusMap(profile);
  const lastResult = new Map<string, boolean>();
  const byId = new Map(scenarios.map((s) => [s.id, s] as const));
  for (const r of profile.simulationHistory) {
    const s = byId.get(r.scenarioId);
    if (!s) continue;
    lastResult.set(r.scenarioId, evaluateDecision(s.isFraudulent, r.decisionDetails.decision).correct);
  }

  const candidates = scenarios
    .filter((s) => lastResult.get(s.id) !== true)
    .map((s) => {
      const seen = lastResult.has(s.id);
      const need = scenarioNeed(s, statuses);
      const weakTags = s.skillTags.filter(isSkillTag).filter((t) => statuses.get(t) === "needs-practice");
      const freshTags = s.skillTags.filter(isSkillTag).filter((t) => {
        const st = statuses.get(t);
        return st === "unassessed" || st === "emerging";
      });
      let tier: number = priority.reinforcement;
      let reason = "A new message to keep your judgment sharp.";
      if (seen) {
        reason = "You misjudged this message before — try it again with fresh eyes.";
      } else if (weakTags.length) {
        tier = priority.weakSkill;
        reason = `Practices ${labelList(weakTags)}, where your recent results were lower.`;
      } else if (freshTags.length) {
        tier = priority.unassessedSkill;
        reason = `Practices ${labelList(freshTags)}, which you haven't tried much yet.`;
      }
      return { s, seen, need, tier, reason };
    })
    .sort(
      (a, b) =>
        b.tier - a.tier ||
        b.need - a.need ||
        Number(a.seen) - Number(b.seen) ||
        a.s.difficulty - b.s.difficulty ||
        a.s.id.localeCompare(b.s.id),
    );

  return candidates.slice(0, Math.floor(limit)).map((c) => ({
    type: "scenario",
    targetId: c.s.id,
    reason: c.reason,
    priority: c.tier,
  }));
}
