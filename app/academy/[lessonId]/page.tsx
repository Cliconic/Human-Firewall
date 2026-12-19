import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { LessonContent } from "@/components/academy/LessonContent";
import { LessonDiagram } from "@/components/academy/LessonDiagram";
import { LessonCompletion } from "@/components/academy/LessonCompletion";
import { lessons, getLesson } from "@/data/lessons";
import { SKILL_LABELS } from "@/lib/learning/skills";

export function generateStaticParams() {
  return lessons.map((l) => ({ lessonId: l.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ lessonId: string }> }): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = getLesson(lessonId);
  return lesson ? { title: lesson.title, description: lesson.description } : { title: "Lesson not found" };
}

export default async function LessonPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  const lesson = getLesson(lessonId);
  if (!lesson) notFound();
  const next = lesson.nextLessonId ? getLesson(lesson.nextLessonId) : undefined;
  const index = lessons.indexOf(lesson) + 1;

  // Insert the diagram after the first section for better pacing.
  const [firstSection, ...rest] = lesson.content.split(/\n(?=## )/);

  return (
    <>
      <SiteNav />
      <main id="main" className="surface-paper grain">
        <article className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Link href="/academy" className="inline-flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> All lessons
          </Link>
          <div className="mt-8 flex items-baseline justify-between border-b-2 border-ink pb-3">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">Lesson {String(index).padStart(2, "0")} · {lesson.difficulty}</p>
            <p className="flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">
              <Clock className="size-3.5" aria-hidden /> {lesson.estimatedMinutes} min read
            </p>
          </div>

          <header className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <div>
              <h1 className="font-serif text-5xl leading-[0.95] sm:text-7xl">{lesson.title}</h1>
              <p className="mt-6 max-w-2xl text-xl leading-relaxed text-ink-soft">{lesson.description}</p>
            </div>
            <aside className="self-end border-l-2 border-signal pl-5">
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink-soft">You will learn to</p>
              <ul className="mt-3 space-y-2 text-[0.95rem] leading-snug">
                {lesson.learningObjectives.map((o) => (
                  <li key={o} className="flex gap-2"><span aria-hidden className="text-signal">•</span><span>{o}</span></li>
                ))}
              </ul>
              <p className="mt-4 flex flex-wrap gap-1.5">
                {lesson.skillTags.map((t) => (
                  <span key={t} className="rounded-full border border-line-paper px-2 py-0.5 text-[0.7rem] text-ink-soft">
                    {SKILL_LABELS[t].label}
                  </span>
                ))}
              </p>
            </aside>
          </header>

          <div className="mt-14 grid gap-12 lg:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="max-w-[44rem] text-[1.06rem]">
              <LessonContent content={firstSection ?? ""} />
              {lesson.diagram && <LessonDiagram kind={lesson.diagram} />}
              <LessonContent content={rest.join("\n")} />

              <section aria-labelledby="takeaways" className="mt-14 bg-ink p-7 text-paper">
                <h2 id="takeaways" className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-paper/60">
                  Key takeaways
                </h2>
                <ol className="mt-4 space-y-3">
                  {lesson.takeaways.map((t, i) => (
                    <li key={t} className="flex gap-3 font-serif text-xl leading-snug">
                      <span className="text-signal">{i + 1}.</span> {t}
                    </li>
                  ))}
                </ol>
              </section>

              <section aria-labelledby="refs" className="mt-12">
                <h2 id="refs" className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">
                  References
                </h2>
                <ol className="mt-3 space-y-2 text-sm">
                  {lesson.sources.map((s) => (
                    <li key={s.url} className="leading-relaxed text-ink-soft">
                      {s.authors} ({s.year}). <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-2 hover:text-signal">{s.title}</a>.
                    </li>
                  ))}
                </ol>
              </section>

              <div className="mt-12">
                <LessonCompletion lesson={lesson} next={next} />
              </div>
            </div>
            <aside className="hidden lg:block">
              <div className="sticky top-24 font-[family-name:var(--font-hand)] text-xl leading-snug text-ink-soft">
                <p className="-rotate-2">margin note:</p>
                <p className="mt-2 rotate-1 text-ink">{lesson.takeaways[0]}</p>
              </div>
            </aside>
          </div>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
