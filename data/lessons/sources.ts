import type { ResearchSource } from "@/lib/types";

/**
 * Shared, verified reference list. Only add sources whose title, author/organization,
 * year and URL have been checked. Unverified academic references belong in a lesson's
 * `researchTodos`, never here.
 */
export const SOURCES = {
  nistPhishScale: {
    title: "NIST Phish Scale User Guide (NIST Technical Note 2276)",
    authors: "Shanée Dawkins, Jody Jacobs — National Institute of Standards and Technology",
    year: 2023,
    url: "https://csrc.nist.gov/pubs/tn/2276/final",
  },
  ftcScams: {
    title: "Scams — Consumer Advice",
    authors: "Federal Trade Commission",
    year: 2024,
    url: "https://consumer.ftc.gov/scams",
  },
  ftcPhishing: {
    title: "How To Recognize and Avoid Phishing Scams",
    authors: "Federal Trade Commission",
    year: 2022,
    url: "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams",
  },
  ftcGiftCards: {
    title: "Avoiding and Reporting Gift Card Scams",
    authors: "Federal Trade Commission",
    year: 2023,
    url: "https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams",
  },
  nistCyber: {
    title: "Cybersecurity resources",
    authors: "National Institute of Standards and Technology",
    year: 2024,
    url: "https://www.nist.gov/cybersecurity",
  },
  cisaSow: {
    title: "Secure Our World",
    authors: "Cybersecurity and Infrastructure Security Agency",
    year: 2023,
    url: "https://www.cisa.gov/secure-our-world",
  },
  hautus1995: {
    title: "Corrections for extreme proportions and their biasing effects on estimated values of d′",
    authors: "Michael J. Hautus",
    year: 1995,
    url: "https://doi.org/10.3758/BF03203619",
  },
  stanislaw1999: {
    title: "Calculation of signal detection theory measures",
    authors: "Harold Stanislaw, Natasha Todorov",
    year: 1999,
    url: "https://doi.org/10.3758/BF03207704",
  },
} satisfies Record<string, ResearchSource>;
