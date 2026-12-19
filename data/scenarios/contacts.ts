import type { TrustedContact } from "@/lib/types";

/**
 * The simulated trusted-contact directory available inside the Simulation Lab.
 * Every entry represents a channel the fictional user already knew BEFORE the
 * message arrived (a phone extension, a number on a card, an official app) —
 * never contact details supplied by the message itself.
 */
export const trustedContacts: TrustedContact[] = [
  { id: "it-helpdesk", name: "IT Help Desk", role: "Technology support", organization: "Brightline Studio", channel: "Phone ext. 4100 (from the staff handbook)" },
  { id: "dana-okafor", name: "Dana Okafor", role: "Finance Manager", organization: "Brightline Studio", channel: "Team chat / desk phone ext. 4120" },
  { id: "priya-natarajan", name: "Priya Natarajan", role: "Studio Director", organization: "Brightline Studio", channel: "Mobile number saved in your contacts" },
  { id: "marcus-lee", name: "Marcus Lee", role: "People Operations", organization: "Brightline Studio", channel: "Team chat" },
  { id: "jordan-kim", name: "Jordan Kim", role: "Office & Events Manager", organization: "Brightline Studio", channel: "Walk over to their desk" },
  { id: "corvid-rep", name: "Corvid Print Co. account rep", role: "Vendor contact", organization: "Corvid Print Co.", channel: "Phone number from the signed vendor contract" },
  { id: "harborline", name: "Harborline Credit Union", role: "Member services", organization: "Harborline Credit Union", channel: "Number printed on the back of your card" },
  { id: "swiftpost", name: "Swiftpost Parcel", role: "Tracking", organization: "Swiftpost", channel: "Official app you installed previously" },
  { id: "library", name: "Harbor Valley Library", role: "Circulation desk", organization: "Harbor Valley Library", channel: "Number on your library card" },
  { id: "theo", name: "Theo Morgan (cousin)", role: "Family", organization: "Family", channel: "Phone number saved in your contacts" },
  { id: "larkspur", name: "City of Larkspur", role: "Parking services", organization: "City of Larkspur", channel: "Number on the city's printed website address you type yourself" },
];

export function getContact(id: string): TrustedContact | undefined {
  return trustedContacts.find((c) => c.id === id);
}
