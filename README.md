# HumanFirewall

**Learn to think before you click.**

HumanFirewall is an open-access cybersecurity education and computational cognitive science initiative. It combines immersive digital simulations, personalized learning and research-backed educational resources to help people of all ages recognize and respond safely to digital deception.

Think of it as a **flight simulator for digital deception**: practice realistic security decisions in a safe, fictional environment, see exactly what you missed and why, and get targeted recommendations for what to learn next.

> v0.1 — foundational prototype. Every message, person, organization and link in the simulator is fictional. Nothing leaves your browser.

## What's in v0.1

| Area | Route | What it does |
| --- | --- | --- |
| Landing (cold open) | `/` | Animated network + firewall motif, an in-site "new message" notification that expands into a fictional email, a decision, specific feedback, then editorial sections on the science. |
| Simulation Lab | `/simulation` | Three-panel fictional mail client (list/message on mobile). Inspect senders, inert links and attachments; consult a simulated trusted-contact directory; classify, report or verify; rate confidence; get scenario-specific feedback. 10-message balanced sessions. |
| Dashboard | `/dashboard` | Real metrics from local data: accuracy, hit/false-alarm rates, balanced accuracy, d′, criterion c, calibration, skill radar + table, recommendations, history with review, local data reset. |
| Academy | `/academy`, `/academy/[lessonId]` | 8 original lessons with objectives, diagrams, takeaways, verified references, completion tracking, search and filters. |
| Research Lab | `/research` | Proposed questions, scientific foundations, an interactive SDT model, roadmap and ethics — clearly labelled by status. |
| Python workspace | `research/` | Independent synthetic SDT simulation + notebook. |

## Tech stack

Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind CSS v4 · shadcn/ui conventions (`cn` + hand-written primitives in `components/ui`) · Lucide icons · Motion · Recharts · localStorage · Vitest · ESLint 9 · npm.

No authentication, database, backend server, external APIs, API keys or analytics.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

## Commands

```bash
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit (strict)
npm run test       # Vitest unit tests
npm run build      # production build
npm start          # serve the production build
```

Deploys to Vercel with zero configuration (framework preset: Next.js).

## Repository structure

```
app/                 Routes (landing, simulation, dashboard, academy, research)
components/
  ui/                Shared primitives, nav, footer, logo, preferences (Joseph)
  landing/           Cold open + editorial sections
  simulation/        Mail client, decision, verification, feedback (Joseph)
  dashboard/         Dashboard sections and charts
  academy/           Lesson index, renderer, diagrams, completion
  research/          SDT explorer, status tags
lib/
  types.ts           Shared contracts (single source of truth)
  scoring/           Pure statistics: outcomes, SDT, metrics, calibration (Max)
  learning/          Pure learning engine: profile updates, recommendations, config (Max)
  simulation/        Session selection + session reducer (Joseph)
  storage/           Versioned, validated localStorage + React hooks (shared)
data/
  scenarios/         18 fictional email scenarios + trusted contacts (Max)
  lessons/           8 lessons + verified source list (Max)
research/            Python research workspace (Max) — not used by the app
docs/                PRODUCT, ARCHITECTURE, ROADMAP, CONTRIBUTING
tests/               Vitest suites
AGENTS.md            Shared instructions for AI coding agents
CLAUDE.md            Claude Code-specific notes (defers to AGENTS.md)
```

## Privacy and safety model

- **Local only.** Results, skill profile, completed lessons, preferences and any in-progress session live in `localStorage` under versioned keys (`humanfirewall:v1:*`). No network calls, telemetry or accounts. Users can erase everything from the dashboard.
- **Fictional and inert.** All domains use the reserved `.example` TLD. Links and attachments are UI elements that reveal metadata and never navigate or download. Tests enforce this.
- **No credentials.** The simulator never asks for passwords, codes, payment or personal data.
- **No premature answers.** The pre-decision UI renders only `VisibleEmailScenario` (no ground truth, explanation or debrief).
- **Not a diagnosis.** Learning profiles describe performance on training tasks, never personality.
- **Defensive patterns only.** Scenarios follow well-known training patterns and are not usable as real campaigns.

## Research workspace

```bash
cd research && python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m models.sdt_synthetic
```

See [research/README.md](research/README.md).

## Current limitations

- Email only (SMS and social simulations are planned).
- Scenario difficulty ratings are author estimates, not empirically calibrated.
- Skill scores credit every tag on a scenario equally; small samples are noisy (the UI says so).
- The learning engine is rule-based and transparent by design; it is not a statistical model yet.
- Progress doesn't sync across devices or browsers (by design, for privacy).
- Some academic references are listed as research TODOs pending verification.
- No automated browser (E2E) tests yet.

## Roadmap

See [docs/ROADMAP.md](docs/ROADMAP.md). Contributor workflow: [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md). Architecture: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
