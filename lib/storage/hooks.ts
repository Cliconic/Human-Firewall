"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { GamificationProgress, LearningProfile, UserPreferences } from "@/lib/types";
import { createInitialLearningProfile } from "@/lib/learning/profile";
import { INITIAL_GAMIFICATION_PROGRESS } from "@/lib/gamification";
import {
  DEFAULT_PREFERENCES,
  STORAGE_KEYS,
  clearAllData,
  readGamificationProgress,
  readPreferences,
  readProfile,
  writePreferences,
  writeProfile,
  writeGamificationProgress,
  type ReadStatus,
} from "./storage";

/**
 * React bindings for the persistence layer, built on useSyncExternalStore so that:
 *  - the server render never touches localStorage (server snapshot is null), and
 *  - every component sees the same profile and updates together (and across tabs).
 */

type Listener = () => void;
const listeners = new Set<Listener>();
let profileCache: { profile: LearningProfile; status: ReadStatus } | null = null;
let prefsCache: UserPreferences | null = null;
let gamificationCache: GamificationProgress | null = null;

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || Object.values(STORAGE_KEYS).includes(e.key as never)) {
      profileCache = null;
      prefsCache = null;
      gamificationCache = null;
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getProfileSnapshot() {
  if (!profileCache) profileCache = readProfile();
  return profileCache;
}

function getPrefsSnapshot() {
  if (!prefsCache) prefsCache = readPreferences();
  return prefsCache;
}

function getGamificationSnapshot() {
  if (!gamificationCache) gamificationCache = readGamificationProgress();
  return gamificationCache;
}

const getServerSnapshot = () => null;

export function setProfile(next: LearningProfile) {
  writeProfile(next);
  profileCache = { profile: next, status: "ok" };
  emit();
}

export function resetAllProgress() {
  clearAllData();
  profileCache = { profile: createInitialLearningProfile(), status: "empty" };
  prefsCache = null;
  gamificationCache = INITIAL_GAMIFICATION_PROGRESS;
  emit();
}

/** Returns null during server render / hydration; the stored profile afterwards. */
export function useLearningProfile() {
  const snap = useSyncExternalStore(subscribe, getProfileSnapshot, getServerSnapshot);
  const update = useCallback((fn: (p: LearningProfile) => LearningProfile) => {
    const current = getProfileSnapshot().profile;
    const next = fn(current);
    if (next !== current) setProfile(next);
  }, []);
  return { profile: snap?.profile ?? null, status: snap?.status ?? null, update, reset: resetAllProgress };
}

export function usePreferences() {
  const prefs = useSyncExternalStore(subscribe, getPrefsSnapshot, getServerSnapshot);
  const setPreferences = useCallback((patch: Partial<UserPreferences>) => {
    const next = { ...getPrefsSnapshot(), ...patch };
    writePreferences(next);
    prefsCache = next;
    emit();
  }, []);
  return { preferences: prefs ?? DEFAULT_PREFERENCES, hydrated: prefs !== null, setPreferences };
}

export function useGamificationProgress() {
  const progress = useSyncExternalStore(subscribe, getGamificationSnapshot, getServerSnapshot);
  const update = useCallback((fn: (p: GamificationProgress) => GamificationProgress) => {
    const next = fn(getGamificationSnapshot());
    if (next !== gamificationCache) {
      writeGamificationProgress(next);
      gamificationCache = next;
      emit();
    }
  }, []);
  return { progress: progress ?? null, update };
}
