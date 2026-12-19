# CLAUDE.md

**Read [AGENTS.md](AGENTS.md) first.** It holds the shared instructions, ownership map, architecture and safety rules for every agent in this repository. This file only adds Claude Code-specific notes.

## Claude Code notes

- Dev server: `.claude/launch.json` defines `humanfirewall` (`npm run dev`, port 3000) for the preview browser.
- Before you say work is done, run `npm run lint && npm run typecheck && npm run test && npm run build`. For UI changes, also check the page in the preview browser (desktop and mobile width, console free of errors).
- Prefer small, owner-scoped changes. If a change crosses into another owner's area (see AGENTS.md), say so explicitly in the summary.
- Don't commit or push unless asked.
