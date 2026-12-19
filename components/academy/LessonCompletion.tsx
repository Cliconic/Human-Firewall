"use client";

import Link from "next/link";
import { ArrowRight, Check, Mail } from "lucide-react";
import type { AcademyLesson } from "@/lib/types";
import { markLessonComplete, markLessonIncomplete } from "@/lib/learning/profile";
import { useLearningProfile } from "@/lib/storage/hooks";

/** Mark-as-complete control plus the next step (next lesson, or practice in the simulator). */
export function LessonCompletion({ lesson, next }: { lesson: AcademyLesson; next?: AcademyLesson }) {
  const { profile, update } = useLearningProfile();
  const done = profile?.completedLessonIds.includes(lesson.id) ?? false;

  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-ink bg-ink sm:grid-cols-2">
      <div className="bg-paper p-6">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft">Finished reading?</p>
        <button
          type="button"
          disabled={!profile}
          aria-pressed={done}
          onClick={() => update((p) => (done ? markLessonIncomplete(p, lesson.id) : markLessonComplete(p, lesson.id)))}
          className={`mt-3 inline-flex h-11 items-center gap-2 rounded-full px-5 font-medium transition-colors ${done ? "bg-verified text-ink" : "bg-ink text-paper hover:bg-black"}`}
        >
          <Check className="size-4" aria-hidden /> {done ? "Completed (undo)" : "Mark as complete"}
        </button>
        <p className="mt-3 text-xs text-ink-soft" role="status">
          {done ? "Saved to your local learning profile." : "Completion is saved in this browser only."}
        </p>
      </div>
      <div className="bg-paper p-6">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft">Next</p>
        {next ? (
          <Link href={`/academy/${next.id}`} className="group mt-3 block">
            <span className="flex items-center gap-2 font-serif text-2xl group-hover:text-signal">
              {next.title} <ArrowRight className="size-5" aria-hidden />
            </span>
            <span className="mt-1 block text-sm text-ink-soft">{next.description}</span>
          </Link>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">You&apos;ve reached the end of the current curriculum.</p>
        )}
        <Link href="/simulation" className="mt-4 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 hover:text-signal">
          <Mail className="size-4" aria-hidden /> Practice in the Simulation Lab
        </Link>
      </div>
    </div>
  );
}
