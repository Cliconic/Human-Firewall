"""Sanity checks for the synthetic SDT model. Run: python -m pytest models (from research/), or python -m models.test_sdt_synthetic."""

from models.sdt_synthetic import SimulationConfig, compare, estimate_summary, log_linear_rate, simulate_decisions
import numpy as np


def test_reproducible() -> None:
    a = simulate_decisions(SimulationConfig(seed=1))
    b = simulate_decisions(SimulationConfig(seed=1))
    assert np.array_equal(a["evidence"], b["evidence"])


def test_large_sample_matches_theory() -> None:
    sim, theory = compare(SimulationConfig(d_prime=1.5, threshold=0.75, trials_per_category=20000, seed=3))
    assert abs(sim.hit_rate - theory.hit_rate) < 0.02
    assert abs(sim.false_alarm_rate - theory.false_alarm_rate) < 0.02
    assert sim.d_prime is not None and abs(sim.d_prime - 1.5) < 0.08


def test_extreme_rates_are_finite() -> None:
    truth = np.array([True] * 5 + [False] * 5)
    flagged = truth.copy()
    s = estimate_summary(truth, flagged)
    assert s.d_prime is not None and np.isfinite(s.d_prime)
    assert log_linear_rate(5, 5) == 5.5 / 6


if __name__ == "__main__":
    test_reproducible()
    test_large_sample_matches_theory()
    test_extreme_rates_are_finite()
    print("all synthetic SDT checks passed")
