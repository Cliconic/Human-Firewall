"""
Synthetic Signal Detection Theory (SDT) simulation for HumanFirewall.

ALL DATA PRODUCED BY THIS MODULE IS SYNTHETIC AND HYPOTHETICAL.
It contains no real people, no real messages, and no phishing content. It exists
to (1) illustrate the equal-variance Gaussian SDT model used by the website's
dashboard and Research Lab, and (2) provide a reproducible starting point for
synthetic-user experiments.

Model
-----
Each simulated message produces a scalar "perceived evidence of deception" x:
    legitimate messages:  x ~ Normal(0, 1)
    fraudulent messages:  x ~ Normal(d', 1)
A simulated user flags a message as suspicious when x > threshold.

Theory:
    hit rate          H = 1 - Phi(threshold - d')
    false-alarm rate  F = 1 - Phi(threshold)
    balanced accuracy   = (H + (1 - F)) / 2
    criterion c         = -0.5 * (Z(H) + Z(F)) = threshold - d'/2

Estimates use the log-linear correction (Hautus, 1995), matching lib/scoring/sdt.ts:
    rate = (count + 0.5) / (trials + 1)

Usage
-----
    python -m models.sdt_synthetic --d-prime 1.5 --threshold 0.75 --trials 200 --seed 7
(run from the research/ directory)
"""

from __future__ import annotations

import argparse
from dataclasses import asdict, dataclass

import numpy as np
from scipy.stats import norm


@dataclass(frozen=True)
class SimulationConfig:
    d_prime: float = 1.5
    threshold: float = 0.75
    trials_per_category: int = 200
    seed: int = 20260319


@dataclass(frozen=True)
class SdtSummary:
    label: str
    hit_rate: float
    false_alarm_rate: float
    balanced_accuracy: float
    d_prime: float | None
    criterion: float | None


def theoretical_summary(d_prime: float, threshold: float) -> SdtSummary:
    """Closed-form predictions of the equal-variance Gaussian model."""
    h = 1.0 - norm.cdf(threshold - d_prime)
    f = 1.0 - norm.cdf(threshold)
    return SdtSummary(
        label="theoretical",
        hit_rate=float(h),
        false_alarm_rate=float(f),
        balanced_accuracy=float((h + (1 - f)) / 2),
        d_prime=float(d_prime),
        criterion=float(threshold - d_prime / 2),
    )


def simulate_decisions(config: SimulationConfig) -> dict[str, np.ndarray]:
    """
    Simulate one SYNTHETIC user's decisions.

    Returns arrays:
        is_fraudulent  (bool)   ground truth for each simulated message
        evidence       (float)  perceived evidence of deception
        flagged        (bool)   whether the simulated user flagged it
    """
    if config.trials_per_category <= 0:
        raise ValueError("trials_per_category must be positive")
    rng = np.random.default_rng(config.seed)
    n = config.trials_per_category
    legit = rng.normal(0.0, 1.0, size=n)
    fraud = rng.normal(config.d_prime, 1.0, size=n)
    evidence = np.concatenate([legit, fraud])
    is_fraudulent = np.concatenate([np.zeros(n, dtype=bool), np.ones(n, dtype=bool)])
    flagged = evidence > config.threshold
    return {"is_fraudulent": is_fraudulent, "evidence": evidence, "flagged": flagged}


def log_linear_rate(count: int, trials: int) -> float:
    """Hautus (1995) log-linear correction; keeps Z() finite for observed rates of 0 or 1."""
    return (count + 0.5) / (trials + 1)


def estimate_summary(is_fraudulent: np.ndarray, flagged: np.ndarray, label: str = "simulated") -> SdtSummary:
    """Estimate SDT metrics from (synthetic) decisions. Discrimination metrics need both categories."""
    signal = is_fraudulent
    noise = ~is_fraudulent
    n_signal, n_noise = int(signal.sum()), int(noise.sum())
    hits = int((flagged & signal).sum())
    false_alarms = int((flagged & noise).sum())
    if n_signal == 0 or n_noise == 0:
        raise ValueError("Need observations from both categories")
    h_raw, f_raw = hits / n_signal, false_alarms / n_noise
    h_c, f_c = log_linear_rate(hits, n_signal), log_linear_rate(false_alarms, n_noise)
    z_h, z_f = norm.ppf(h_c), norm.ppf(f_c)
    return SdtSummary(
        label=label,
        hit_rate=h_raw,
        false_alarm_rate=f_raw,
        balanced_accuracy=(h_raw + (1 - f_raw)) / 2,
        d_prime=float(z_h - z_f),
        criterion=float(-0.5 * (z_h + z_f)),
    )


def compare(config: SimulationConfig) -> tuple[SdtSummary, SdtSummary]:
    data = simulate_decisions(config)
    return estimate_summary(data["is_fraudulent"], data["flagged"]), theoretical_summary(config.d_prime, config.threshold)


def _fmt(summary: SdtSummary) -> str:
    d = asdict(summary)
    return "  ".join(f"{k}={v:.3f}" if isinstance(v, float) else f"{k}={v}" for k, v in d.items())


def main() -> None:
    parser = argparse.ArgumentParser(description="Synthetic SDT simulation (hypothetical data only).")
    parser.add_argument("--d-prime", type=float, default=SimulationConfig.d_prime)
    parser.add_argument("--threshold", type=float, default=SimulationConfig.threshold)
    parser.add_argument("--trials", type=int, default=SimulationConfig.trials_per_category, help="trials per category")
    parser.add_argument("--seed", type=int, default=SimulationConfig.seed)
    args = parser.parse_args()
    config = SimulationConfig(args.d_prime, args.threshold, args.trials, args.seed)
    simulated, theoretical = compare(config)
    print("SYNTHETIC DATA — hypothetical simulated user, not human results")
    print(f"config: {config}")
    print(_fmt(simulated))
    print(_fmt(theoretical))


if __name__ == "__main__":
    main()
