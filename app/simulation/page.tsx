import type { Metadata } from "next";
import { Suspense } from "react";
import { SimulationApp } from "@/components/simulation/SimulationApp";

export const metadata: Metadata = {
  title: "Simulation Lab",
  description: "Practice digital judgment in a realistic, fictional email workspace. No timers, no real data.",
};

export default function SimulationPage() {
  return (
    <Suspense fallback={<div className="grid min-h-[100svh] place-items-center bg-obsidian text-sm text-muted">Loading training environment…</div>}>
      <SimulationApp />
    </Suspense>
  );
}
