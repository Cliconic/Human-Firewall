import { describe, expect, it } from "vitest";
import { allScenarios, trustedContacts, toVisibleScenario } from "@/data/scenarios";
import { lessons } from "@/data/lessons";
import { SKILL_TAGS, isSkillTag } from "@/lib/learning";

const RESERVED_HOST = /(^|\.)(example|example\.com|example\.org|example\.net)$/;

function hostOf(url: string) {
  return new URL(url).hostname;
}

function domainOf(address: string) {
  return address.split("@")[1] ?? "";
}

describe("scenario library", () => {
  it("has at least 16 scenarios with a roughly balanced mix", () => {
    expect(allScenarios.length).toBeGreaterThanOrEqual(16);
    const fraud = allScenarios.filter((s) => s.isFraudulent).length;
    const legit = allScenarios.length - fraud;
    expect(Math.abs(fraud - legit)).toBeLessThanOrEqual(2);
  });

  it("has unique IDs", () => {
    const ids = allScenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers multiple difficulty levels", () => {
    expect(new Set(allScenarios.map((s) => s.difficulty)).size).toBeGreaterThanOrEqual(4);
  });

  it("every scenario is schema-valid", () => {
    const lessonIds = new Set(lessons.map((l) => l.id));
    const contactIds = new Set(trustedContacts.map((c) => c.id));
    for (const s of allScenarios) {
      expect(s.type).toBe("email");
      expect([1, 2, 3, 4, 5]).toContain(s.difficulty);
      expect(s.skillTags.length).toBeGreaterThan(0);
      for (const t of s.skillTags) expect(isSkillTag(t), `${s.id}: bad skill ${t}`).toBe(true);
      expect(s.recommendedLessonIds.length).toBeGreaterThan(0);
      for (const l of s.recommendedLessonIds) expect(lessonIds.has(l), `${s.id}: missing lesson ${l}`).toBe(true);
      expect(s.explanation.length).toBeGreaterThan(40);
      expect(s.safeAction.length).toBeGreaterThan(10);
      expect(s.debrief.evidence.length).toBeGreaterThan(0);
      // The takeaway is one short sentence in plain language.
      expect(s.debrief.summary.length, `${s.id}: summary`).toBeGreaterThan(20);
      expect(s.debrief.summary.length, `${s.id}: summary too long`).toBeLessThanOrEqual(140);
      expect(s.debrief.summary, `${s.id}: em dash`).not.toMatch(/\u2014/);
      expect(s.debrief.cognitiveConcepts.length).toBeGreaterThan(0);
      expect(contactIds.has(s.debrief.verificationOutcome.contactId), `${s.id}: unknown contact`).toBe(true);
      expect(s.content.subject.length).toBeGreaterThan(0);
      expect(Number.isNaN(Date.parse(s.content.sentAt))).toBe(false);
    }
  });

  it("uses only reserved fictional domains and inert links", () => {
    for (const s of allScenarios) {
      expect(domainOf(s.content.senderAddress), s.id).toMatch(RESERVED_HOST);
      for (const link of s.content.links) {
        expect(link.displayDestination.startsWith("https://"), s.id).toBe(true);
        expect(hostOf(link.displayDestination), s.id).toMatch(RESERVED_HOST);
      }
      // No URLs to non-reserved hosts hidden in text
      const text = `${s.content.body} ${s.context} ${s.explanation}`;
      for (const m of text.matchAll(/https?:\/\/[^\s)]+/g)) expect(hostOf(m[0]), s.id).toMatch(RESERVED_HOST);
    }
  });

  it("visible scenarios carry no answer key", () => {
    for (const s of allScenarios) {
      const v = toVisibleScenario(s) as unknown as Record<string, unknown>;
      for (const k of ["isFraudulent", "explanation", "safeAction", "debrief", "recommendedLessonIds", "difficulty"]) {
        expect(k in v).toBe(false);
      }
      const json = JSON.stringify(v).toLowerCase();
      for (const word of ["phishing", "scam", "fraudulent", "this is fake", "legitimate message"]) {
        expect(json.includes(word), `${s.id} visible text contains "${word}"`).toBe(false);
      }
    }
  });
});

describe("lesson library", () => {
  it("has at least seven lessons with unique IDs", () => {
    expect(lessons.length).toBeGreaterThanOrEqual(7);
    const ids = lessons.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("lessons are substantive and well-formed", () => {
    const ids = new Set(lessons.map((l) => l.id));
    for (const l of lessons) {
      expect(l.content.split(/\s+/).length, l.id).toBeGreaterThan(250);
      expect(l.takeaways.length).toBeGreaterThanOrEqual(2);
      expect(l.learningObjectives.length).toBeGreaterThanOrEqual(2);
      expect(l.sources.length).toBeGreaterThan(0);
      for (const src of l.sources) expect(src.url.startsWith("https://")).toBe(true);
      for (const t of l.skillTags) expect(SKILL_TAGS).toContain(t);
      if (l.nextLessonId) expect(ids.has(l.nextLessonId)).toBe(true);
    }
  });

  it("every skill is taught by at least one lesson", () => {
    for (const tag of SKILL_TAGS) expect(lessons.some((l) => l.skillTags.includes(tag)), tag).toBe(true);
  });
});
