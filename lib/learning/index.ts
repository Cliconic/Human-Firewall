/**
 * Learning Engine public API (v0.1: transparent, deterministic, rule-based).
 * Owned by the learning/scoring workstream — see AGENTS.md.
 */
export { ALGORITHM_CONFIG } from "./config";
export * from "./skills";
export * from "./profile";
export * from "./recommend";
export { calculatePerformanceMetrics } from "@/lib/scoring/metrics";
