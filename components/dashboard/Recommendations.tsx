import Link from "next/link";
import { BookOpen, Mail } from "lucide-react";
import type { LearningRecommendation } from "@/lib/types";
import { getLesson } from "@/data/lessons";
import { getScenario } from "@/data/scenarios";

export function Recommendations({ lessons, scenarios }: { lessons: LearningRecommendation[]; scenarios: LearningRecommendation[] }) {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div>
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint">Lessons</p>
        {lessons.length === 0 ? (
          <p className="mt-3 text-sm text-muted">You&apos;ve completed every lesson. Nice work.</p>
        ) : (
          <ul className="mt-3 space-y-3">
            {lessons.map((r) => {
              const l = getLesson(r.targetId);
              if (!l) return null;
              return (
                <li key={r.targetId}>
                  <Link href={`/academy/${l.id}`} className="group flex gap-3 rounded-lg border border-line p-4 transition-colors hover:border-line-strong">
                    <BookOpen className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />
                    <span>
                      <span className="block font-medium text-cream group-hover:underline">{l.title}</span>
                      <span className="mt-1 block text-sm text-muted">{r.reason}</span>
                      <span className="mt-2 block font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">
                        {l.difficulty} · {l.estimatedMinutes} min
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div>
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-faint">Practice messages</p>
        <ul className="mt-3 space-y-3">
          {scenarios.map((r) => {
            const s = getScenario(r.targetId);
            if (!s) return null;
            return (
              <li key={r.targetId}>
                <Link href={`/simulation?practice=${encodeURIComponent(s.id)}`} className="group flex gap-3 rounded-lg border border-line p-4 transition-colors hover:border-line-strong">
                  <Mail className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />
                  <span>
                    <span className="block font-medium text-cream group-hover:underline">&ldquo;{s.content.subject}&rdquo;</span>
                    <span className="mt-1 block text-sm text-muted">{r.reason}</span>
                    <span className="mt-2 block font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">Starts a session that includes this message</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
