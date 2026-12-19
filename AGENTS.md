# AGENTS.md — instructions for AI coding agents

This file is the shared instruction set for every AI agent (Claude Code, Codex, others) working in this repository. Read it fully before making changes.

## Project

HumanFirewall ("Learn to think before you click") is an open-access cybersecurity education and computational cognitive science web app: a safe, fictional "flight simulator for digital deception." Read `README.md`, then `docs/ARCHITECTURE.md`.

## Commands

```bash
npm run dev        # dev server on :3000
npm run lint       # ESLint (must pass)
npm run typecheck  # tsc --noEmit, strict (must pass)
npm run test       # Vitest (must pass)
npm run build      # Next.js production build (must pass)
```

Run all four checks before you say a task is done. Report real results; don't claim something works unless you checked it.

## Ownership

| Owner | Paths |
| --- | --- |
| **Joseph** | `app/simulation`, `components/simulation`, `components/ui`, `components/landing`, `lib/simulation`, visual design and frontend experience |
| **Max** | `lib/learning`, `lib/scoring`, `data/scenarios`, `data/lessons`, `research/` |
| **Shared** | `lib/types.ts`, `lib/storage`, `app/dashboard`, `app/academy`, `app/research`, `components/dashboard`, `components/academy`, `components/research`, `docs/`, dependencies and build config |

Stay inside the area you were asked to work on. If a task requires changing another owner's area or a shared contract, say so and keep that change minimal and additive.

## Architecture rules

- `lib/types.ts` is the single source of truth for contracts. Don't duplicate types. Changes must be additive and follow `docs/CONTRIBUTING.md` → "Changing a shared interface".
- `lib/scoring`, `lib/learning` and `lib/simulation` are **pure** (no React, no DOM, no storage, no `Date.now()` without an injectable parameter). Keep them unit-testable.
- Tunable numbers live in `lib/learning/config.ts`, not inline.
- Rates and statistics return `null`, never `NaN` or `Infinity`.
- Use 0–1 for confidence, rates and scores, and milliseconds for time.
- A `verify` decision is neither correct nor incorrect. Safe behavior is tracked separately.
- The pre-decision UI must render only `VisibleEmailScenario` (via `toVisibleScenario`). Never leak `isFraudulent`, explanations, red flags or the debrief before a decision.
- Storage goes through `lib/storage` (versioned keys, validation). Components never touch `localStorage` directly.
- Client components that read storage must be SSR-safe (`useSyncExternalStore` hooks in `lib/storage/hooks.ts`).
- Server components must not import constants from `"use client"` modules (this caused a runtime bug once; shared constants go in plain modules such as `components/ui/nav-links.ts`).

## Safety rules (non-negotiable)

- Fictional content only. Domains must use reserved names (`.example`, `example.com`, `example.org`, `example.net`).
- All links and attachments are inert UI. No real URLs in scenario content, no downloads.
- Never request, transmit or collect real passwords, codes, payment data or personal information.
- No analytics, telemetry, tracking, remote calls, external AI APIs, API keys or secrets.
- Don't generate deployable phishing material, credential-harvesting pages, or persuasive impersonations of real organizations or people.
- Don't imitate real OS or system notifications outside the clearly labelled training UI.
- No invented statistics, testimonials, partners or citations. Add a research TODO instead.
- Learning profiles are performance descriptions, never psychological diagnoses.
- Research: never auto-download datasets, never commit datasets or results, never collect participant data without ethical review.

## Design rules

- Brand palette: Obsidian `#0B0D10`, Graphite `#1C2229`, Signal Orange `#FF6333`, Paper Cream `#F3F0E7`, Verified Green `#A3FFBF` (tokens in `app/globals.css`).
- The simulation workspace must stay **neutral and realistic**: no brand decoration, hints or color-coding that reveal answers.
- Avoid generic SaaS card grids, gradients and hacker clichés. Keep the editorial and network motifs.
- Respect `prefers-reduced-motion` and the in-app reduced-motion and large-text preferences.
- Keyboard accessible, visible focus, semantic HTML, text alternatives for charts.

## Testing

- Add or extend tests in `tests/` for any logic change in `lib/`.
- `tests/data.test.ts` guards scenario safety. Never weaken it to make content pass.

## Git

- Don't create remotes, push, or open PRs without explicit human authorization.
- Conventional Commits. Never commit `.env*`, `node_modules`, `.next`, datasets or private data.
