# Architecture

HumanFirewall v0.1 is a fully static, client-side Next.js App Router application. There is no backend: all state lives in the browser's `localStorage`. Pure TypeScript modules hold all of the logic (scoring, learning, session selection) and can be unit-tested with no DOM.

## System overview

```mermaid
flowchart LR
  subgraph Data["data/ (static, versioned)"]
    SC[scenarios/<br/>18 email scenarios<br/>+ trusted contacts]
    LS[lessons/<br/>8 lessons + sources]
  end

  subgraph Lib["lib/ (pure TypeScript)"]
    T[types.ts<br/>shared contracts]
    SIM[simulation/<br/>session selection<br/>+ session reducer]
    SCO[scoring/<br/>outcomes · SDT · metrics<br/>· calibration]
    LRN[learning/<br/>profile updates<br/>· recommendations · config]
    STO[storage/<br/>validated localStorage<br/>+ React hooks]
  end

  subgraph UI["app/ + components/ (React)"]
    LAND[/ landing cold open/]
    LAB[/simulation/]
    DASH[/dashboard/]
    ACAD[/academy/]
    RES[/research/]
  end

  BROWSER[(localStorage<br/>humanfirewall:v1:*)]

  SC --> SIM
  SC -->|toVisibleScenario| LAB
  LS --> ACAD
  SIM --> LAB
  SCO --> LRN
  SCO --> DASH
  LRN --> LAB
  LRN --> DASH
  LRN --> ACAD
  LAB --> STO
  DASH --> STO
  ACAD --> STO
  STO <--> BROWSER
  T -.-> Lib
  T -.-> Data
```

Python research code under `research/` is independent. The web app never imports it.

## Shared contracts (`lib/types.ts`)

`types.ts` is the single source of truth. The core interfaces (`Scenario`, `SimulationResult`, `EmailScenario`, `DecisionDetails`, `DetailedSimulationResult`, `SkillPerformance`, `LearningProfile`, `GamificationProgress`, `Lesson`, `ResearchSource`, `LearningRecommendation`, `PerformanceMetrics`) match the spec exactly. Extensions are additive:

| Type | Purpose |
| --- | --- |
| `AuthoredEmailScenario` | `EmailScenario` + `version` + `debrief` (evidence with location, cognitive concepts, verification outcome). This is the shape the data files use. |
| `VisibleEmailScenario` | What the UI may render before a decision: no `isFraudulent`, explanation, red flags or debrief. Produced by `toVisibleScenario`. |
| `AcademyLesson` | `Lesson` + objectives, diagram key, next lesson, research TODOs. |
| `TrustedContact`, `VerificationOutcome`, `EvidenceLocation` | Simulated out-of-band verification. |
| `UserPreferences`, `CalibrationBin` | Accessibility settings, calibration chart data. |

### Semantics

- **Scales.** Confidence, rates and skill scores are 0–1. UI confidence options map to 0.5 / 0.65 / 0.8 / 0.95. Times are in milliseconds.
- **Decisions.** `legitimate` and `suspicious` are classifications. `verify` means the user chose independent verification and declined to commit to a classification.
- **Outcomes** (`lib/scoring/outcome.ts`). The "signal" is fraud:

| | decided `suspicious` | decided `legitimate` | decided `verify` |
| --- | --- | --- | --- |
| fraudulent | hit | miss | unresolved |
| legitimate | false alarm | correct rejection | unresolved |

  A `verify` result is neither right nor wrong. It is excluded from accuracy and SDT, and counted in `verificationRate`.
- **Safe behavior** is tracked separately. A decision is *safe* unless the user trusted a fraudulent message: `suspicious` or `verify` on fraud, or anything on a legitimate message. `SimulationResult.correct` is true for hits and correct rejections. It is false for misses, false alarms and `verify`. `verify` results are kept in history but excluded from accuracy, SDT and skill scores (use the outcome, not `correct`, to tell them apart).
- **Independent verification.** `verifiedIndependently` is true only if the user consulted the scenario's relevant trusted contact through the directory before deciding.
- **Profiles are performance descriptions**, never psychological diagnoses.

## Data flow: one decision

1. `SimulationApp` holds a `SessionState` driven by `sessionReducer` (`lib/simulation/session.ts`).
2. Opening a message dispatches `open` (records `openedAt` to time the response). Inspecting links, sender details, attachments or the directory dispatches `log` / `verify`, which build `actionsTaken` and `contactsTried`.
3. Submitting dispatches `decide`. The reducer builds a `DetailedSimulationResult` (decision, confidence, reasons, response time, actions, verification, scenario version).
4. The app calls `updateLearningProfile(profile, result, scenario)`. This is pure: it appends history and, for resolved decisions, updates each tagged skill (attempts, correct attempts, running-mean confidence, proficiency). It ignores duplicate results.
5. `useLearningProfile().update` writes the profile to storage. `useSyncExternalStore` notifies every subscriber (including other tabs via `storage` events).
6. `FeedbackPanel` renders the authored debrief, highlights evidence in the email, and links recommended lessons.

## Simulation lifecycle

`StartScreen` → `createSession` (select 10 scenarios, seeded) → workspace (list / viewer / directory / decision) → feedback per message → all decided → `complete` → `SessionSummary` → dashboard or new session. Sessions are saved under `humanfirewall:v1:session`, so a refresh resumes. An invalid or stale saved session (for example, one that references a deleted scenario) is discarded. `/simulation?practice=<id>` starts a one-message practice session.

### Session randomization strategy

Implemented in `selectSessionScenarios` (documented inline):

1. **Stratify** by ground truth so every session is balanced (counts differ by at most one; which class gets the extra slot is random). An all-fraud session would reward blanket suspicion.
2. **Order each pool by familiarity**: unseen → previously misjudged → previously correct. Within each familiarity group, prefer scenarios whose skills need practice; break ties randomly.
3. **Take k from each pool**, shuffle together, then stable-sort into three difficulty bands (1–2, 3, 4–5) so sessions warm up while the fraud/legit order within each band stays unpredictable.
4. **Seeded** mulberry32 RNG, so tests can reproduce sessions.

## Scoring (`lib/scoring`)

- `calculatePerformanceMetrics` returns the spec's `PerformanceMetrics`. `calculateDetailedMetrics` adds counts, verification rate, safe-behavior rates, calibration gap and an SDT stability flag.
- **Rates** return `null` when the denominator is 0. They never return `NaN`.
- **SDT**: `d′ = Z(H) − Z(F)`, `c = −(Z(H) + Z(F)) / 2`, with the log-linear correction (Hautus, 1995) `(count + 0.5) / (trials + 1)` applied before the z-transform, so perfect or zero rates stay finite. Positive `c` means conservative (tends to trust); negative means liberal (tends to report). d′ and c are `null` until both categories have at least one trial. `sdtIsStable` flags fewer than 10 trials per category.
- `inverseNormalCdf` uses Acklam's rational approximation (relative error around 1e-9). `normalCdf` uses an erf approximation.
- **Calibration**: confidence bins `[0.5–0.6), [0.6–0.75), [0.75–0.9), [0.9–1]` show average confidence against observed accuracy (classifications only). `calibrationGap` = mean confidence − accuracy, once there are at least 5 attempts.

## Learning engine (`lib/learning`)

All thresholds live in `config.ts` (`ALGORITHM_CONFIG`). Change the numbers there, not inline.

- **Skill status** (`skills.ts`): `unassessed` (0 attempts) · `emerging` (fewer than 3) · `needs-practice` (score under 0.6) · `developing` · `strong` (0.85 and above). A skill score is the share of correct classifications on scenarios tagged with that skill. Every tag on a scenario gets equal credit.
- **Lesson recommendations** (`recommendLessons`) assign each unfinished lesson an ordinal tier, with a plain-language reason:
  4. recommended by a scenario the user misclassified within the last 10 results (needs the optional `scenarios` argument)
  3. teaches a skill marked needs-practice
  2. teaches an unassessed or emerging skill
  1. everything else (reinforcement, next in the curriculum)

  Ties go to more weak skills matched, then beginner lessons first, then curriculum order. Completed lessons are excluded. At most 3 are returned.
- **Scenario recommendations** (`recommendNextScenarios`): unseen, then misjudged, weighted by skill need.

## Simulation rewards (`lib/gamification`)

- Correct classifications award 100 XP, multiplied by the resulting streak: 1× for streaks 1–2, 1.5× for 3–4, and 2× for 5+.
- Incorrect classifications reset the streak. A false alarm (flagging a legitimate message) also deducts 25 XP, floored at zero.
- Clearance thresholds, multiplier boundaries and badge conditions live in `ALGORITHM_CONFIG.gamification`.
- The reward record stores XP, current and best streaks, specialty badges, and the two category streaks needed to unlock Eagle Eye and Skeptic. It is local-only and separate from learning metrics.
- The UI applies reward state 300 ms after a decision, alongside the APPROVED/DENIED stamp landing.

## Storage (`lib/storage`)

- Keys: `humanfirewall:v1:profile`, `humanfirewall:v1:preferences`, `humanfirewall:v1:session`, `humanfirewall:v1:gamification`.
- Every read is validated by hand-written guards (`validate.ts`). Invalid data returns `null`, the dashboard shows a "couldn't read saved data" notice, and the user can reset.
- `deserializeProfile` fills in skills added after the profile was saved, so adding a skill tag doesn't break existing users.
- Hooks (`hooks.ts`, client only) use `useSyncExternalStore` with a `null` server snapshot, so SSR never touches `window` and hydration doesn't mismatch.
- **Migration path**: bump `profileVersion` in config and the key prefix, and add a migration in `deserializeProfile`.

## UI layers

- **Brand world**: `components/landing`, `components/research`, page chrome (`SiteNav`, `SiteFooter`). Canvas network animation (`NetworkCanvas`) pauses offscreen or in hidden tabs, and renders a static frame with reduced motion.
- **Neutral simulation world**: `components/simulation`. It uses system UI fonts, a neutral palette and no hints. The feedback panel switches back to brand styling.
- **Primitives**: `components/ui` (shadcn-style, hand-written with `cn`).
- **Accessibility**: skip link, landmarks, visible focus, `prefers-reduced-motion` plus an in-app toggle, a large-text toggle (root font scaling), a table alternative to the radar chart, native `<dialog>` for confirmations, container queries so the narrow viewer panel stays usable.

## Research workspace

`research/` is a Python package (`models/sdt_synthetic.py`) and notebook that simulate synthetic observers and check that the estimator recovers known d′ and c. It mirrors the TypeScript implementation, so the two can be cross-checked. It never touches real participant data.

## Extension points

| Want to… | Touch |
| --- | --- |
| Add a scenario | `data/scenarios/email-scenarios.ts` (bump `version` when editing one). `tests/data.test.ts` enforces schema, reserved domains, balance and no answer leaks. |
| Add a lesson | `data/lessons/lessons.ts` (+ `sources.ts`). Map it to skills in `skillsTaught`. |
| Add a skill tag | `SkillTag` in `types.ts`, `SKILL_LABELS` in `lib/learning/skills.ts`, and at least one lesson and scenario. |
| Add a channel (SMS/social) | New scenario type extending `Scenario` (`channel`), a new viewer under `components/simulation`. Scoring and learning are channel-agnostic. |
| Change thresholds | `lib/learning/config.ts` |
| Swap the rule engine for a model | Keep the `recommendLessons` / `updateLearningProfile` signatures. |

## Known limitations

- Equal credit for every skill tag. No item-response modeling of difficulty.
- Difficulty is an author estimate.
- SDT estimates from 10-trial sessions are noisy (flagged in the UI).
- No E2E tests. Component behavior was checked manually in a browser.
- localStorage can be cleared by the browser, and there is no cross-device sync by design.

## Deviations from the v0.1 spec

- **Extra component directories**: `components/landing` and `components/research` keep the brand-world sections separate from the dashboard and academy components.
- **shadcn/ui**: primitives are hand-written in shadcn's style (`cn`, variants) instead of being generated with the shadcn CLI, to avoid pulling in Radix for a small number of components.
- **Hero headline**: because the page opens with the interactive cold open, the headline "Can you trust what you see, hear, and read?" moved to the first section after it (`#mission`).
- **Logo**: a firewall-brick mark with one cream "human" brick, instead of a shield.
- **`recommendLessons(profile, lessons, scenarios?)`**: an optional third argument enables the recent-miss tier.
- **Inbox order**: messages are listed in session order (difficulty bands), not by date.
- **Lesson content** is stored as a small markdown subset rendered by `LessonContent` (no raw HTML).
