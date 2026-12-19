/**
 * HumanFirewall shared data contracts.
 *
 * This file is the single source of truth for the interfaces that connect the
 * Simulation Lab, Learning Engine, Scoring module, Dashboard, and Academy.
 * Changing a required field here is a cross-team change: see docs/CONTRIBUTING.md
 * ("Shared interface change procedure") before editing.
 *
 * Scales: confidence, proficiency, accuracy and all rates are 0–1.
 * Time: response times are milliseconds; timestamps are ISO-8601 strings.
 */

// ---------------------------------------------------------------------------
// Core contracts (required fields are frozen — extend, don't modify)
// ---------------------------------------------------------------------------

export interface Scenario {
  id: string;
  type: "email" | "sms" | "social";
  difficulty: 1 | 2 | 3 | 4 | 5;
  isFraudulent: boolean;
  skillTags: string[];
  explanation: string;
  recommendedLessonIds: string[];
}

export interface SimulationResult {
  scenarioId: string;
  /** Whether the final fraud classification matched ground truth. */
  correct: boolean;
  /** Self-reported confidence, 0–1. */
  confidence: number;
  responseTimeMs: number;
  /** Ordered log of inspection actions, e.g. "inspect-link:0", "open-directory". */
  actionsTaken: string[];
}

// ---------------------------------------------------------------------------
// Supporting types
// ---------------------------------------------------------------------------

export type SkillTag =
  | "sender-verification"
  | "link-inspection"
  | "urgency"
  | "authority"
  | "context-evaluation"
  | "sensitive-information"
  | "independent-verification";

/**
 * The user's top-level response to a message.
 * "verify" means "I'm unsure — I'll check through a trusted channel first".
 * A verify decision is never itself scored as right or wrong; the user resolves
 * the scenario after the simulated verification workflow (see DecisionDetails).
 */
export type UserDecision = "legitimate" | "suspicious" | "verify";

export interface EmailContent {
  senderName: string;
  senderAddress: string;
  recipientName: string;
  subject: string;
  body: string;
  sentAt: string;
  links: {
    label: string;
    /** Inert, fictional destination shown when the user inspects the link. */
    displayDestination: string;
  }[];
  attachments: {
    name: string;
    fileType: string;
  }[];
}

export interface EmailScenario extends Scenario {
  type: "email";
  content: EmailContent;
  /** Background the fictional recipient knows (shown before the decision). */
  context: string;
  /** What a careful person should do (shown after the decision). */
  safeAction: string;
  learningObjectives: string[];
  difficultyRationale: string;
  verificationAvailable: boolean;
}

export interface DecisionDetails {
  /** The user's FINAL classification ("legitimate" | "suspicious"). "verify" only if left unresolved. */
  decision: UserDecision;
  /** True if the user used the simulated trusted-channel verification before deciding. */
  verifiedIndependently: boolean;
  /** Evidence cues the user said informed their decision. */
  selectedReasonTags: string[];
}

export interface DetailedSimulationResult extends SimulationResult {
  decisionDetails: DecisionDetails;
  completedAt: string;
  scenarioVersion: number;
}

export interface SkillPerformance {
  skillId: SkillTag;
  attempts: number;
  correctAttempts: number;
  /** Observed proportion correct, 0–1. Only meaningful when attempts > 0. */
  proficiency: number;
  /** Mean self-reported confidence on attempts for this skill, or null if unassessed. */
  confidence: number | null;
  lastPracticedAt: string | null;
}

export interface LearningProfile {
  version: number;
  totalScenarios: number;
  correctScenarios: number;
  skills: SkillPerformance[];
  completedLessonIds: string[];
  simulationHistory: DetailedSimulationResult[];
  updatedAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  skillTags: SkillTag[];
  difficulty: "beginner" | "intermediate" | "advanced";
  estimatedMinutes: number;
  /** Lightweight markdown: "## heading", paragraphs, "- " bullets, "> " callouts. */
  content: string;
  sources: ResearchSource[];
  takeaways: string[];
}

export interface ResearchSource {
  title: string;
  authors: string;
  year: number;
  url: string;
}

export interface LearningRecommendation {
  type: "lesson" | "scenario";
  targetId: string;
  reason: string;
  /** Higher = more important. Not a probability. */
  priority: number;
}

export interface PerformanceMetrics {
  totalAttempts: number;
  accuracy: number | null;
  /** P(flagged suspicious | fraudulent). */
  hitRate: number | null;
  /** P(flagged suspicious | legitimate). */
  falseAlarmRate: number | null;
  balancedAccuracy: number | null;
  averageConfidence: number | null;
  signalDetectionDPrime: number | null;
  /** Criterion c. Negative = tendency to flag as suspicious; positive = tendency to trust. */
  responseBias: number | null;
}

// ---------------------------------------------------------------------------
// Extensions (additive; safe to evolve)
// ---------------------------------------------------------------------------

/** Lesson metadata used by the Academy UI. */
export interface LessonExtras {
  learningObjectives: string[];
  /** Optional illustration key rendered by components/academy/LessonDiagram. */
  diagram?: "deception-anatomy" | "url-anatomy" | "sdt" | "verification-loop" | "time-pressure";
  nextLessonId?: string;
  /** Unverified academic citations to resolve later (never rendered as sources). */
  researchTodos?: string[];
}

export type AcademyLesson = Lesson & LessonExtras;

/** Simulated directory entry for independent verification. */
export interface TrustedContact {
  id: string;
  name: string;
  role: string;
  organization: string;
  channel: string;
}

/** What the simulated trusted channel reports when the user verifies a scenario. */
export interface VerificationOutcome {
  contactId: string;
  response: string;
}

export type EvidenceLocation = "sender" | "subject" | "body" | "link" | "attachment" | "context";

/** Post-decision teaching material, kept separate from visible message content. */
export interface ScenarioDebrief {
  /** Specific evidence cues, each tied to a part of the message. */
  evidence: { cue: string; detail: string; location: EvidenceLocation }[];
  cognitiveConcepts: { name: string; detail: string }[];
  verificationOutcome: VerificationOutcome;
}

/** Full authored scenario: visible content + answer key + debrief. */
export interface AuthoredEmailScenario extends EmailScenario {
  version: number;
  debrief: ScenarioDebrief;
}

/**
 * What the simulation UI is allowed to render BEFORE a decision.
 * Contains no ground truth, explanation, or debrief.
 */
export interface VisibleEmailScenario {
  id: string;
  type: "email";
  content: EmailContent;
  context: string;
  verificationAvailable: boolean;
}

export interface UserPreferences {
  largeText: boolean;
  reducedMotion: boolean;
}

export type SpecialtyBadgeId = "eagle-eye" | "skeptic" | "streak-master" | "zero-trust-god" | "survived-the-gauntlet";

/** Local-only game progress for the Simulation Lab. */
export interface GamificationProgress {
  totalXp: number;
  streak: number;
  bestStreak: number;
  unlockedBadges: SpecialtyBadgeId[];
  phishingStreak: number;
  legitimateStreak: number;
}

export interface CalibrationBin {
  lower: number;
  upper: number;
  count: number;
  meanConfidence: number | null;
  accuracy: number | null;
}
