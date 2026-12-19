import type {
  DetailedSimulationResult,
  LearningProfile,
  Scenario,
  UserDecision,
} from "@/lib/types";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { getSkillStatus } from "@/lib/learning/skills";
import { scenarioNeed } from "@/lib/learning/recommend";
import { createRng, shuffle } from "./random";

/**
 * SESSION SELECTION STRATEGY (documented in docs/ARCHITECTURE.md)
 *
 * 1. Stratify: split the library into fraudulent and legitimate pools so every
 *    session is balanced (counts differ by at most one; which class gets the extra
 *    slot is random). Balance matters: an all-fraud session would reward blanket suspicion.
 * 2. Within each pool, order candidates by familiarity:
 *      unseen → previously misjudged → previously answered correctly,
 *    and among unseen, prefer scenarios targeting skills that need practice
 *    (ties broken randomly). This makes sessions mildly adaptive without hiding variety.
 * 3. Take the first k from each pool, shuffle together, then stable-sort into
 *    three difficulty bands (1–2, 3, 4–5) so sessions warm up gradually while the
 *    fraud/legit order within each band stays unpredictable.
 *
 * Seeded randomness (mulberry32) makes sessions reproducible in tests.
 */
export function selectSessionScenarios<S extends Scenario>(
  library: S[],
  profile: LearningProfile,
  length: number,
  seed: number = Date.now(),
): S[] {
  const n = Math.max(0, Math.min(Math.floor(length), library.length));
  if (n === 0) return [];
  const rng = createRng(seed);

  const statuses = new Map(profile.skills.map((s) => [s.skillId, getSkillStatus(s)] as const));
  const last = new Map<string, boolean>();
  for (const r of profile.simulationHistory) {
    const sc = library.find((s) => s.id === r.scenarioId);
    if (sc) last.set(sc.id, evaluateDecision(sc.isFraudulent, r.decisionDetails.decision).correct);
  }
  const familiarity = (s: S) => (!last.has(s.id) ? 0 : last.get(s.id) === false ? 1 : 2);

  const order = (pool: S[]) => {
    const randomKey = new Map(shuffle(pool, rng).map((s, i) => [s.id, i] as const));
    return [...pool].sort(
      (a, b) =>
        familiarity(a) - familiarity(b) ||
        scenarioNeed(b, statuses) - scenarioNeed(a, statuses) ||
        (randomKey.get(a.id) ?? 0) - (randomKey.get(b.id) ?? 0),
    );
  };

  const fraud = order(library.filter((s) => s.isFraudulent));
  const legit = order(library.filter((s) => !s.isFraudulent));

  let fraudCount = Math.floor(n / 2);
  if (n % 2 === 1 && rng() < 0.5) fraudCount += 1;
  fraudCount = Math.min(fraudCount, fraud.length);
  const legitCount = Math.min(n - fraudCount, legit.length);
  fraudCount = Math.min(n - legitCount, fraud.length);

  const chosen = shuffle([...fraud.slice(0, fraudCount), ...legit.slice(0, legitCount)], rng);
  const band = (d: number) => (d <= 2 ? 0 : d === 3 ? 1 : 2);
  return chosen
    .map((s, i) => ({ s, i }))
    .sort((a, b) => band(a.s.difficulty) - band(b.s.difficulty) || a.i - b.i)
    .map(({ s }) => s);
}

// ---------------------------------------------------------------------------
// Session state (pure reducer used by the Simulation Lab UI)
// ---------------------------------------------------------------------------

export type Folder = "inbox" | "reported" | "archived";

export interface MessageState {
  scenarioId: string;
  read: boolean;
  folder: Folder;
  actions: string[];
  /** ms timestamp when the message was first opened, for responseTimeMs. */
  openedAt: number | null;
  /** Trusted contacts the user reached out to, in order. */
  contactsTried: string[];
  result: DetailedSimulationResult | null;
}

export interface SessionState {
  version: 1;
  sessionId: string;
  startedAt: string;
  scenarioIds: string[];
  messages: Record<string, MessageState>;
  completedAt: string | null;
  difficulty?: "standard" | "impossible";
  correctCount?: number;
}

export function createSession(scenarioIds: string[], now: Date = new Date(), difficulty: "standard" | "impossible" = "standard"): SessionState {
  const messages: Record<string, MessageState> = {};
  for (const id of scenarioIds) {
    messages[id] = { scenarioId: id, read: false, folder: "inbox", actions: [], openedAt: null, contactsTried: [], result: null };
  }
  return {
    version: 1,
    sessionId: `s-${now.getTime().toString(36)}`,
    startedAt: now.toISOString(),
    scenarioIds,
    messages,
    completedAt: null,
    difficulty,
    correctCount: 0,
  };
}

export type SessionAction =
  | { type: "open"; scenarioId: string; at: number }
  | { type: "log"; scenarioId: string; action: string }
  | { type: "verify"; scenarioId: string; contactId: string }
  | {
      type: "decide";
      scenarioId: string;
      scenario: Scenario;
      decision: Exclude<UserDecision, "verify">;
      confidence: number;
      reasonTags: string[];
      /** The trusted contact that can actually confirm or refute this scenario. */
      verificationContactId: string | null;
      scenarioVersion: number;
      at: number;
      completedAt: string;
    }
  | { type: "complete"; completedAt: string };

function patch(state: SessionState, id: string, update: (m: MessageState) => MessageState): SessionState {
  const m = state.messages[id];
  if (!m) return state;
  return { ...state, messages: { ...state.messages, [id]: update(m) } };
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "open":
      return patch(state, action.scenarioId, (m) =>
        m.read ? m : { ...m, read: true, openedAt: m.openedAt ?? action.at, actions: [...m.actions, "open"] },
      );
    case "log":
      return patch(state, action.scenarioId, (m) =>
        m.result || m.actions.includes(action.action) ? m : { ...m, actions: [...m.actions, action.action] },
      );
    case "verify":
      return patch(state, action.scenarioId, (m) =>
        m.result
          ? m
          : {
              ...m,
              contactsTried: m.contactsTried.includes(action.contactId) ? m.contactsTried : [...m.contactsTried, action.contactId],
              actions: [...m.actions, `verify:${action.contactId}`],
            },
      );
    case "decide":
      const decided = patch(state, action.scenarioId, (m) => {
        if (m.result) return m;
        const ev = evaluateDecision(action.scenario.isFraudulent, action.decision);
        // Only verification through the RELEVANT trusted channel counts as independent verification.
        const verifiedIndependently =
          action.verificationContactId !== null && m.contactsTried.includes(action.verificationContactId);
        const result: DetailedSimulationResult = {
          scenarioId: action.scenarioId,
          correct: ev.correct,
          confidence: action.confidence,
          responseTimeMs: Math.max(0, action.at - (m.openedAt ?? action.at)),
          actionsTaken: [...m.actions, `decide:${action.decision}`],
          decisionDetails: {
            decision: action.decision,
            verifiedIndependently,
            selectedReasonTags: action.reasonTags,
          },
          completedAt: action.completedAt,
          scenarioVersion: action.scenarioVersion,
        };
        return { ...m, result, folder: action.decision === "suspicious" ? "reported" : "archived" };
      });
      const result = decided.messages[action.scenarioId]?.result;
      const previous = state.messages[action.scenarioId]?.result;
      return result && !previous ? { ...decided, correctCount: (state.correctCount ?? 0) + (result.correct ? 1 : 0) } : decided;
    case "complete":
      return state.completedAt ? state : { ...state, completedAt: action.completedAt };
    default:
      return state;
  }
}

export function sessionProgress(state: SessionState): { done: number; total: number } {
  const total = state.scenarioIds.length;
  const done = state.scenarioIds.filter((id) => state.messages[id]?.result).length;
  return { done, total };
}
