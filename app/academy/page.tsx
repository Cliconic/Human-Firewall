import type { Metadata } from "next";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { AcademyIndex } from "@/components/academy/AcademyIndex";
import { lessons } from "@/data/lessons";

export const metadata: Metadata = {
  title: "Academy",
  description: "Short, accessible, research-informed lessons on digital deception and safe decision-making.",
};

export default function AcademyPage() {
  return (
    <>
      <SiteNav />
      <main id="main" className="surface-paper grain">
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">HumanFirewall Academy</p>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">Vol. 01 · {lessons.length} lessons</p>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <h1 className="font-serif text-6xl leading-[0.92] sm:text-8xl">
              The <em className="text-signal">Academy</em>
            </h1>
            <p className="text-lg leading-relaxed text-ink-soft">
              Short lessons on how deception works and how good decisions get made — written in plain language, grounded in public guidance and decision science, and linked to what you practice in the simulator.
            </p>
          </div>
          <div className="mt-14">
            <AcademyIndex lessons={lessons} />
          </div>
          <p className="mt-12 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Coming later: blog posts, embedded videos, interactive exercises, school curricula, workshop guides for older adults, and downloadable resources. See the project roadmap.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
