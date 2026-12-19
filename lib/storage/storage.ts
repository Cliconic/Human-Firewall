import type { GamificationProgress, LearningProfile, UserPreferences } from "@/lib/types";
import { createInitialLearningProfile, createInitialSkills } from "@/lib/learning/profile";
import { INITIAL_GAMIFICATION_PROGRESS } from "@/lib/gamification";
import type { SessionState } from "@/lib/simulation/session";
import { isValidGamificationProgress, isValidPreferences, isValidProfile, isValidSession } from "./validate";

/**
 * Versioned localStorage persistence. Everything stays in the user's browser:
 * no accounts, analytics, telemetry, or network calls.
 *
 * Keys are namespaced and versioned. If a schema changes incompatibly, bump the
 * version in the key and (optionally) add a migration in `readProfile`.
 */
export const STORAGE_KEYS = {
  profile: "humanfirewall:v1:profile",
  preferences: "humanfirewall:v1:preferences",
  session: "humanfirewall:v1:session",
  gamification: "humanfirewall:v1:gamification",
} as const;

export const DEFAULT_PREFERENCES: UserPreferences = { largeText: false, reducedMotion: false };

/** Minimal Storage-like interface so tests can inject an in-memory store. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Returns window.localStorage when available (never on the server), else null. */
export function getBrowserStore(): KeyValueStore | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    // Access can throw in private modes or when storage is disabled.
    return null;
  }
}

export type ReadStatus = "ok" | "empty" | "corrupted" | "unavailable";

function readJson(store: KeyValueStore | null, key: string): { status: ReadStatus; value: unknown } {
  if (!store) return { status: "unavailable", value: null };
  let raw: string | null;
  try {
    raw = store.getItem(key);
  } catch {
    return { status: "unavailable", value: null };
  }
  if (raw === null) return { status: "empty", value: null };
  try {
    return { status: "ok", value: JSON.parse(raw) };
  } catch {
    return { status: "corrupted", value: null };
  }
}

function writeJson(store: KeyValueStore | null, key: string, value: unknown): boolean {
  if (!store) return false;
  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // Quota exceeded or storage disabled — the app keeps working in memory.
  }
}

export function serializeProfile(profile: LearningProfile): string {
  return JSON.stringify(profile);
}

/**
 * Parse a stored profile. Malformed data yields a fresh profile and status "corrupted"
 * rather than crashing. Missing skills (e.g. added in a later version) are filled in.
 */
export function deserializeProfile(raw: string | null): { profile: LearningProfile; status: ReadStatus } {
  if (raw === null) return { profile: createInitialLearningProfile(), status: "empty" };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { profile: createInitialLearningProfile(), status: "corrupted" };
  }
  if (!isValidProfile(parsed)) return { profile: createInitialLearningProfile(), status: "corrupted" };
  const known = new Set(parsed.skills.map((s) => s.skillId));
  const skills = [...parsed.skills, ...createInitialSkills().filter((s) => !known.has(s.skillId))];
  return { profile: { ...parsed, skills }, status: "ok" };
}

export function readProfile(store: KeyValueStore | null = getBrowserStore()): { profile: LearningProfile; status: ReadStatus } {
  if (!store) return { profile: createInitialLearningProfile(), status: "unavailable" };
  let raw: string | null = null;
  try {
    raw = store.getItem(STORAGE_KEYS.profile);
  } catch {
    return { profile: createInitialLearningProfile(), status: "unavailable" };
  }
  return deserializeProfile(raw);
}

export function writeProfile(profile: LearningProfile, store: KeyValueStore | null = getBrowserStore()): boolean {
  return writeJson(store, STORAGE_KEYS.profile, profile);
}

export function readPreferences(store: KeyValueStore | null = getBrowserStore()): UserPreferences {
  const { status, value } = readJson(store, STORAGE_KEYS.preferences);
  return status === "ok" && isValidPreferences(value) ? value : DEFAULT_PREFERENCES;
}

export function writePreferences(prefs: UserPreferences, store: KeyValueStore | null = getBrowserStore()): boolean {
  return writeJson(store, STORAGE_KEYS.preferences, prefs);
}

export function readSession(store: KeyValueStore | null = getBrowserStore()): SessionState | null {
  const { status, value } = readJson(store, STORAGE_KEYS.session);
  return status === "ok" && isValidSession(value) ? value : null;
}

export function writeSession(session: SessionState | null, store: KeyValueStore | null = getBrowserStore()): boolean {
  if (!store) return false;
  if (session === null) {
    try {
      store.removeItem(STORAGE_KEYS.session);
      return true;
    } catch {
      return false;
    }
  }
  return writeJson(store, STORAGE_KEYS.session, session);
}

export function readGamificationProgress(store: KeyValueStore | null = getBrowserStore()): GamificationProgress {
  const { status, value } = readJson(store, STORAGE_KEYS.gamification);
  return status === "ok" && isValidGamificationProgress(value) ? value : INITIAL_GAMIFICATION_PROGRESS;
}

export function writeGamificationProgress(progress: GamificationProgress, store: KeyValueStore | null = getBrowserStore()): boolean {
  return writeJson(store, STORAGE_KEYS.gamification, progress);
}

/** Erase all HumanFirewall data from this browser. */
export function clearAllData(store: KeyValueStore | null = getBrowserStore()): void {
  if (!store) return;
  for (const key of Object.values(STORAGE_KEYS)) {
    try {
      store.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}

/** In-memory store for tests and environments without localStorage. */
export function createMemoryStore(initial: Record<string, string> = {}): KeyValueStore {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}
