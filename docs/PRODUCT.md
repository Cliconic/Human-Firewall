# HumanFirewall — Product

## Vision

A free, private "flight simulator for digital deception" that helps anyone build real-world digital judgment: practicing realistic decisions safely, understanding mistakes through cognitive science, and receiving personalized learning — grounded in transparent mathematics rather than fear.

The core educational claim: **good security education improves discrimination** between legitimate and deceptive communications. It should not merely make people more suspicious, because blanket suspicion has real costs (missed work, ignored genuine alerts, alarm fatigue).

## Target audiences (intended — not current partners)

- Students and teenagers building their first account habits
- Older adults (plain language, large text, no timers, family/finance scenarios)
- Families
- Schools and educators
- Public libraries
- Community organizations

## User journey (v0.1)

1. **Cold open** (`/`): a fictional "1 new message" notification → realistic email → decide or verify → specific feedback → "Welcome to HumanFirewall."
2. **Explore**: editorial sections on the psychology of deception, the mathematics of trust (interactive SDT), the platform, and the community mission.
3. **Train** (`/simulation`): a 10-message balanced session in a fictional inbox as "Alex Morgan" at Brightline Studio. Inspect, verify, decide, rate confidence, read feedback.
4. **Reflect** (session summary → `/dashboard`): metrics, skill profile, calibration, history, recommendations with reasons.
5. **Learn** (`/academy`): read recommended lessons, mark them complete.
6. **Return**: start another session; selection prefers unseen scenarios and weaker skills.

## Functional requirements (implemented)

- Realistic three-panel mail UI; mobile list → message navigation
- Sender details, inert link inspection with hover status bar, attachment metadata
- Simulated trusted-contact directory; only the relevant contact can confirm a scenario
- Decisions: Looks legitimate / Report as suspicious / Verify first (verification does not end the scenario)
- Confidence (4 levels, stored 0–1) and optional reason tags
- Scenario-specific feedback: correctness, behavioral safety, evidence (highlighted in the email), cognitive concepts, how to verify, confidence reflection, recommended lessons
- Sessions: start, navigate, progress, complete, summary, review, resume after refresh
- Learning profile, metrics (incl. SDT and calibration) and rule-based recommendations
- Academy with search/filter, 8 lessons, completion tracking
- Research Lab with interactive SDT model and status-labelled content
- Accessibility: large-text option, reduced-motion option (plus OS setting), keyboard navigation, visible focus, semantic landmarks, skip link, table alternative to charts, no time limits
- Local-only persistence with validation, graceful corruption handling and reset

## Design philosophy

- **Two visual worlds.** The brand world (Obsidian, Graphite, Signal Orange, Paper Cream, Verified Green; network/firewall motif; editorial paper sections with halftone, torn edges, handwritten annotations) and the **neutral simulation world** (an ordinary-looking mail client with no decorative graphics or hints). Feedback transitions back into the brand world.
- **Honest content.** No fake statistics, testimonials, partners or research findings. Equations shown are the ones the product actually uses.
- **Non-shaming feedback.** Mistakes are framed as normal and informative.
- **Plain language** for teenagers and older adults alike.

## MVP scope

Email simulation, local learning engine, dashboard, Academy (8 lessons), Research Lab, Python synthetic workspace, documentation.

## Explicitly deferred

- SMS and social-media simulations
- Accounts, sync, classrooms, educator dashboards
- Statistical/ML recommendation models, empirical difficulty calibration
- Any server-side data collection or analytics
- Human-participant research (requires ethical review and consent first)
- Localization, audio/video content, downloadable workshop kits
- E2E browser test suite
