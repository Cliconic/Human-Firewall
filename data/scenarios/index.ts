import type { AuthoredEmailScenario, VisibleEmailScenario } from "@/lib/types";
import { emailScenarios } from "./email-scenarios";

export { emailScenarios } from "./email-scenarios";
export { trustedContacts, getContact } from "./contacts";

/** All scenarios available to the Simulation Lab (email only in v0.1). */
export const allScenarios: AuthoredEmailScenario[] = emailScenarios;

export function getScenario(id: string): AuthoredEmailScenario | undefined {
  return allScenarios.find((s) => s.id === id);
}

/**
 * Strip ground truth and teaching material from a scenario so the
 * pre-decision UI physically cannot render it. (Client-side data is not
 * secret — this protects against accidental reveals, not determined users.)
 */
export function toVisibleScenario(s: AuthoredEmailScenario): VisibleEmailScenario {
  return {
    id: s.id,
    type: s.type,
    content: s.content,
    context: s.context,
    verificationAvailable: s.verificationAvailable,
  };
}
