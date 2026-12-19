import { describe, expect, it } from "vitest";
import {
  STORAGE_KEYS,
  clearAllData,
  createMemoryStore,
  deserializeProfile,
  readPreferences,
  readProfile,
  readSession,
  serializeProfile,
  writePreferences,
  writeProfile,
  writeSession,
} from "@/lib/storage";
import { createInitialLearningProfile, updateLearningProfile } from "@/lib/learning";
import { createSession } from "@/lib/simulation";
import { makeResult, makeScenario } from "./helpers";

describe("profile serialization", () => {
  it("round-trips a profile", () => {
    const s = makeScenario("f1", true);
    const p = updateLearningProfile(createInitialLearningProfile(), makeResult("f1", "suspicious"), s);
    const { profile, status } = deserializeProfile(serializeProfile(p));
    expect(status).toBe("ok");
    expect(profile).toEqual(p);
  });

  it("handles empty, malformed and invalid data without throwing", () => {
    expect(deserializeProfile(null).status).toBe("empty");
    expect(deserializeProfile("{not json").status).toBe("corrupted");
    expect(deserializeProfile(JSON.stringify({ hello: "world" })).status).toBe("corrupted");
    const bad = { ...createInitialLearningProfile(), totalScenarios: -1 };
    expect(deserializeProfile(JSON.stringify(bad)).status).toBe("corrupted");
    const badConfidence = createInitialLearningProfile();
    const r = makeResult("x", "suspicious", { confidence: 3 });
    expect(deserializeProfile(JSON.stringify({ ...badConfidence, simulationHistory: [r] })).status).toBe("corrupted");
  });

  it("fills in skills missing from older data", () => {
    const p = createInitialLearningProfile();
    const partial = { ...p, skills: p.skills.slice(0, 3) };
    const { profile, status } = deserializeProfile(JSON.stringify(partial));
    expect(status).toBe("ok");
    expect(profile.skills).toHaveLength(7);
  });
});

describe("store read/write", () => {
  it("persists profile, preferences and session; clears everything", () => {
    const store = createMemoryStore();
    expect(readProfile(store).status).toBe("empty");
    const p = createInitialLearningProfile();
    writeProfile(p, store);
    expect(readProfile(store).profile).toEqual(p);

    expect(readPreferences(store)).toEqual({ largeText: false, reducedMotion: false, soundEffects: true });
    writePreferences({ largeText: true, reducedMotion: false }, store);
    expect(readPreferences(store).largeText).toBe(true);
    // Preferences saved before the soundEffects field existed still load, with sound on.
    expect(readPreferences(store).soundEffects).toBe(true);
    writePreferences({ largeText: false, reducedMotion: false, soundEffects: false }, store);
    expect(readPreferences(store).soundEffects).toBe(false);

    const session = createSession(["a", "b"]);
    writeSession(session, store);
    expect(readSession(store)).toEqual(session);

    clearAllData(store);
    for (const k of Object.values(STORAGE_KEYS)) expect(store.getItem(k)).toBeNull();
  });

  it("returns defaults when storage is unavailable or corrupted", () => {
    expect(readProfile(null).status).toBe("unavailable");
    const store = createMemoryStore({ [STORAGE_KEYS.preferences]: "oops", [STORAGE_KEYS.session]: "{\"version\":2}" });
    expect(readPreferences(store).largeText).toBe(false);
    expect(readSession(store)).toBeNull();
  });

  it("survives a throwing store", () => {
    const throwing = {
      getItem: () => {
        throw new Error("denied");
      },
      setItem: () => {
        throw new Error("quota");
      },
      removeItem: () => {
        throw new Error("denied");
      },
    };
    expect(readProfile(throwing).status).toBe("unavailable");
    expect(writeProfile(createInitialLearningProfile(), throwing)).toBe(false);
    expect(() => clearAllData(throwing)).not.toThrow();
  });
});
