# HumanFirewall Research Workspace

A Python workspace for computational research, **independent of the Next.js website**. The website never imports or runs anything in this folder.

> **Status:** No studies have been conducted. Everything here is either an established concept, a proposed question, or a **synthetic** demonstration. Never present synthetic output as human data.

## Setup

```bash
cd research
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

## Contents

| Path | Purpose |
| --- | --- |
| `models/sdt_synthetic.py` | Reproducible synthetic SDT simulation: configurable d′ and threshold, simulated vs. theoretical hit/false-alarm rates, balanced accuracy, d′ and c (log-linear correction, matching `lib/scoring/sdt.ts`). |
| `models/test_sdt_synthetic.py` | Sanity checks (reproducibility, convergence to theory, extreme-rate handling). |
| `notebooks/01_signal_detection_intro.ipynb` | Introduction to the model with plots. Outputs are not committed. |
| `results/` | Local outputs. Generated CSV/PNG/parquet files are git-ignored. |

Run:

```bash
python -m models.sdt_synthetic --d-prime 1.5 --threshold 0.75 --trials 200 --seed 7
python -m models.test_sdt_synthetic      # or: python -m pytest models
```

## Adding public behavioral datasets

1. Confirm the dataset is public, its license allows research use, and it contains no personally identifying information.
2. **Do not commit the data.** Place it under `research/data/` (git-ignored) and document the source, license, version/date and download instructions in `research/DATASETS.md`.
3. Never write scripts that download datasets automatically without a human reviewing the source.
4. Record any preprocessing in code (not by hand) so results are reproducible.

## Fitting models and evaluating generalization

- Start with per-person equal-variance SDT (d′, c) and report uncertainty (e.g. bootstrap intervals).
- Consider unequal-variance SDT, hierarchical/Bayesian SDT, and IRT models for scenario difficulty.
- Hold out people (not just trials) when evaluating predictive models, so results generalize to new users.
- Compare against simple baselines (overall accuracy, the v0.1 rule-based engine).

## Synthetic-user experiments

Synthetic learners are useful for checking whether an algorithm can recover known weaknesses and how many observations it needs. Report results as **properties of the simulation under stated assumptions** — simulated improvement does not establish real learning effectiveness.

## Connecting to the website

The website's learning engine (`lib/learning/`) is deliberately rule-based and transparent. To replace it with a statistical model:

1. Prototype and validate here.
2. Port the inference step to TypeScript behind the same function signatures (`recommendLessons`, `recommendNextScenarios`, `updateLearningProfile`) or add new functions alongside them.
3. Put every parameter in `lib/learning/config.ts` and document it in `docs/ARCHITECTURE.md`.

## Ethics

Any human-participant research requires appropriate institutional ethical review and informed consent **before** recruitment or data collection. See the Research Lab page and `docs/PRODUCT.md`.

## Research TODOs (unverified citations — do not cite until verified)

- Green & Swets (1966), *Signal Detection Theory and Psychophysics* — add a stable publisher URL.
- Macmillan & Creelman (2005), *Detection Theory: A User's Guide* (2nd ed.) — add a stable publisher URL.
- Peer-reviewed work on time pressure, authority cues and phishing susceptibility — locate and verify.
- Kahneman (2011) and Cialdini on dual-process thinking / influence — verify editions and URLs.
