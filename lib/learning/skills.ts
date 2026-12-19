import type { SkillPerformance, SkillTag } from "@/lib/types";
import { ALGORITHM_CONFIG } from "./config";

export const SKILL_TAGS: readonly SkillTag[] = [
  "sender-verification",
  "link-inspection",
  "urgency",
  "authority",
  "context-evaluation",
  "sensitive-information",
  "independent-verification",
] as const;

export const SKILL_LABELS: Record<SkillTag, { label: string; short: string; description: string }> = {
  "sender-verification": { label: "Sender verification", short: "Sender", description: "Checking who a message is really from." },
  "link-inspection": { label: "Link inspection", short: "Links", description: "Reading where a link actually leads." },
  urgency: { label: "Evaluating urgency", short: "Urgency", description: "Telling real deadlines from manufactured pressure." },
  authority: { label: "Evaluating authority", short: "Authority", description: "Weighing requests that invoke power or position." },
  "context-evaluation": { label: "Context evaluation", short: "Context", description: "Comparing a message with what you already know." },
  "sensitive-information": { label: "Protecting sensitive info", short: "Sensitive info", description: "Recognizing requests for keys to your accounts." },
  "independent-verification": { label: "Independent verification", short: "Verification", description: "Confirming through channels you already trust." },
};

export function isSkillTag(value: string): value is SkillTag {
  return (SKILL_TAGS as readonly string[]).includes(value);
}

/**
 * Plain-language status for a skill, based only on observed counts.
 * "unassessed" (no attempts) is deliberately distinct from "needs-practice"
 * (enough attempts, low observed accuracy).
 */
export type SkillStatus = "unassessed" | "emerging" | "needs-practice" | "developing" | "strong";

export function getSkillStatus(skill: SkillPerformance): SkillStatus {
  const { minAttemptsForSkillEstimate, weakSkillThreshold, strongSkillThreshold } = ALGORITHM_CONFIG.learning;
  if (skill.attempts === 0) return "unassessed";
  if (skill.attempts < minAttemptsForSkillEstimate) return "emerging";
  if (skill.proficiency < weakSkillThreshold) return "needs-practice";
  if (skill.proficiency >= strongSkillThreshold) return "strong";
  return "developing";
}

export const SKILL_STATUS_LABELS: Record<SkillStatus, string> = {
  unassessed: "Not yet practiced",
  emerging: "Too few attempts to tell",
  "needs-practice": "Worth more practice",
  developing: "Developing",
  strong: "Consistently strong",
};
