# Roadmap

Status labels match the Research Lab: **Implemented**, **In progress**, **Planned**, **Future**.

## v0.1 — Foundational prototype (Implemented)

Landing cold open · email Simulation Lab (18 scenarios) · local learning engine · SDT and calibration metrics · dashboard · Academy (8 lessons) · Research Lab · synthetic Python workspace · docs.

## v0.2 — Hardening and content (Planned)

### Joseph (app, simulation, frontend)
- [ ] Playwright E2E tests for the core journey (cold open → session → dashboard → lesson → reset)
- [ ] Scenario keyboard shortcuts (j/k, r for report, v for verify) with a discoverable help sheet
- [ ] Mobile polish pass on the simulation workspace and feedback panel
- [ ] Lighthouse and axe accessibility audit; fix contrast and ARIA findings
- [ ] Favicon, Open Graph image, 404 page in the brand style
- [ ] Session review mode: step back through a finished session with all highlights

### Max (learning, scoring, data, research)
- [ ] Peer-review all 18 scenarios for realism and fairness; adjust difficulty ratings
- [ ] Add 8–12 more scenarios to fill weak skill coverage
- [ ] Verify the research TODOs in each lesson and replace them with checked citations
- [ ] Unit tests for edge cases in `recommendNextScenarios` and calibration bins
- [ ] Notebook: recovery of d′ and c with session-sized samples; recommend a minimum trial count
- [ ] Draft a pre-registration-style plan for a future (ethically reviewed) study

### Shared
- [ ] Decide the storage migration policy (`v1` → `v2`)
- [ ] Content style guide (tone, reading level, non-shaming feedback)
- [ ] Deploy a preview to Vercel (requires repo owner approval)

## v0.3 — More channels (Future)

- SMS simulation (phone UI, short links shown inert)
- Social and direct-message simulation
- Voice-call transcript scenarios (no audio synthesis of real people)
- Channel-agnostic metrics across channels

## v0.4 — Adaptive learning (Future)

- Bayesian skill estimates (beta-binomial per skill) in place of raw proportions
- Item difficulty estimated from (consented, aggregated) data. Requires ethics review.
- Spaced repetition of misjudged patterns

## v1.0 — Community (Future)

- Educator and library workshop mode (offline-capable, no accounts)
- Printable lesson cards
- Localization
- Optional, explicitly consented, privacy-preserving research participation, only after IRB or equivalent review
