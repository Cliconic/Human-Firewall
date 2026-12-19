# Contributing

HumanFirewall is developed by two people (Joseph and Max) with AI coding agents (Claude Code and Codex). These rules keep parallel work from colliding.

## Setup

```bash
npm install
npm run dev
```

Before every PR:

```bash
npm run lint && npm run typecheck && npm run test && npm run build
```

## Branching

- `main` is always deployable.
- Branch names: `<owner>/<short-topic>`, e.g. `joseph/sms-viewer`, `max/calibration-tests`, `shared/storage-v2`.
- Keep branches short-lived. Rebase on `main` before opening a PR.

## Pull requests

- One concern per PR. Describe what changed, why, and how it was checked (commands run, pages visited).
- Screenshots for any UI change (desktop and mobile).
- **Areas you don't own need the owner's review** (see the ownership table below).
- Don't merge with failing lint, typecheck, tests or build.

## Ownership

| Owner | Paths |
| --- | --- |
| **Joseph** | `app/simulation`, `components/simulation`, `components/ui`, `components/landing`, `lib/simulation`, visual design and frontend experience |
| **Max** | `lib/learning`, `lib/scoring`, `data/scenarios`, `data/lessons`, `research/` |
| **Shared** | `lib/types.ts`, `lib/storage`, `app/dashboard`, `app/academy`, `app/research`, `components/dashboard`, `components/academy`, `components/research`, `docs/`, dependencies and build config |

## Changing a shared interface

`lib/types.ts` and `lib/storage` are contracts. To change them:

1. Open an issue or a draft PR describing the change and why.
2. Get agreement from both owners.
3. Make the change **additively** where possible (new optional fields, new types). Avoid renaming or removing.
4. If stored data shape changes, bump the storage key version and write a migration in `lib/storage/storage.ts`.
5. Update `docs/ARCHITECTURE.md` in the same PR.

## Commit conventions

[Conventional Commits](https://www.conventionalcommits.org/):

```
feat(simulation): add keyboard shortcuts
fix(scoring): return null for empty categories
docs(architecture): document storage migration
test(learning): cover recent-miss tier
chore(deps): bump next
```

## Testing expectations

- Pure logic (`lib/**`) needs unit tests in `tests/`. Scoring math is tested against hand-computed values.
- New scenarios must pass `tests/data.test.ts` (reserved domains, inert links, no answer leaks, balance).
- UI changes: manually check the affected pages in a browser, including keyboard navigation and reduced motion.

## Content and safety rules (non-negotiable)

- Only reserved example domains (`.example`, `example.com/org/net`).
- Links and attachments are inert. Never add real URLs to scenario content.
- Never request or collect real credentials, codes, payment or personal data.
- No analytics, telemetry or remote calls.
- No invented statistics, testimonials, partners or citations. Use a research TODO instead.
- Scenarios teach recognition. They must not be usable as real campaign templates or impersonate real organizations.
- Profiles describe training performance, never personality or psychology.
