"use client";

import Link from "next/link";
import { CheckCircle2, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { AcademyLesson, SkillTag } from "@/lib/types";
import { SKILL_LABELS, SKILL_TAGS } from "@/lib/learning/skills";
import { useLearningProfile } from "@/lib/storage/hooks";
import { cn } from "@/components/ui/cn";

type Status = "all" | "complete" | "incomplete";

export function AcademyIndex({ lessons }: { lessons: AcademyLesson[] }) {
  const { profile } = useLearningProfile();
  const completed = new Set(profile?.completedLessonIds ?? []);
  const [query, setQuery] = useState("");
  const [difficulty, setDifficulty] = useState<"all" | AcademyLesson["difficulty"]>("all");
  const [skill, setSkill] = useState<"all" | SkillTag>("all");
  const [status, setStatus] = useState<Status>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lessons.filter((l) => {
      if (q && !`${l.title} ${l.description} ${l.content}`.toLowerCase().includes(q)) return false;
      if (difficulty !== "all" && l.difficulty !== difficulty) return false;
      if (skill !== "all" && !l.skillTags.includes(skill)) return false;
      if (status === "complete" && !completed.has(l.id)) return false;
      if (status === "incomplete" && completed.has(l.id)) return false;
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessons, query, difficulty, skill, status, profile?.completedLessonIds]);

  const select = "h-10 rounded-md border border-line-paper bg-white/70 px-3 text-sm text-ink";

  return (
    <div>
      <div role="search" className="grid gap-3 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <label className="relative block">
          <span className="sr-only">Search lessons</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lessons…"
            className="h-10 w-full rounded-md border border-line-paper bg-white/70 pl-9 pr-3 text-sm text-ink placeholder:text-ink-soft"
          />
        </label>
        <label>
          <span className="sr-only">Difficulty</span>
          <select className={cn(select, "w-full")} value={difficulty} onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}>
            <option value="all">All levels</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Skill</span>
          <select className={cn(select, "w-full")} value={skill} onChange={(e) => setSkill(e.target.value as typeof skill)}>
            <option value="all">All skills</option>
            {SKILL_TAGS.map((t) => (
              <option key={t} value={t}>
                {SKILL_LABELS[t].label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Completion status</span>
          <select className={cn(select, "w-full")} value={status} onChange={(e) => setStatus(e.target.value as Status)}>
            <option value="all">Any status</option>
            <option value="incomplete">Not completed</option>
            <option value="complete">Completed</option>
          </select>
        </label>
      </div>

      <p className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-ink-soft" aria-live="polite">
        {filtered.length} of {lessons.length} lessons
      </p>

      <ol className="mt-3 border-t-2 border-ink">
        {filtered.map((l) => {
          const idx = lessons.indexOf(l) + 1;
          const done = completed.has(l.id);
          return (
            <li key={l.id} className="border-b border-line-paper">
              <Link href={`/academy/${l.id}`} className="group grid gap-3 py-7 sm:grid-cols-[4rem_minmax(0,1fr)_12rem] sm:items-baseline">
                <span className="font-serif text-3xl text-ink-soft">{String(idx).padStart(2, "0")}</span>
                <span>
                  <span className="flex items-center gap-2 font-serif text-3xl leading-tight group-hover:text-signal">
                    {l.title}
                    {done && <CheckCircle2 className="size-5 shrink-0 text-verified-ink" aria-label="Completed" />}
                  </span>
                  <span className="mt-2 block max-w-2xl leading-relaxed text-ink-soft">{l.description}</span>
                  <span className="mt-3 flex flex-wrap gap-1.5">
                    {l.skillTags.map((t) => (
                      <span key={t} className="rounded-full border border-line-paper px-2 py-0.5 text-[0.7rem] text-ink-soft">
                        {SKILL_LABELS[t].label}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-soft sm:text-right">
                  {l.difficulty} · {l.estimatedMinutes} min
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      {filtered.length === 0 && <p className="py-10 text-center text-ink-soft">No lessons match those filters.</p>}
    </div>
  );
}
