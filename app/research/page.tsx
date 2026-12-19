import type { Metadata } from "next";
import { SiteNav } from "@/components/ui/SiteNav";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { SdtExplorer } from "@/components/research/SdtExplorer";
import { StatusTag } from "@/components/research/StatusTag";
import { FigLabel } from "@/components/ui/FigLabel";
import { SOURCES } from "@/data/lessons";

export const metadata: Metadata = {
  title: "Research Lab",
  description: "HumanFirewall's intellectual foundation: proposed research questions, scientific foundations, an interactive Signal Detection Theory model, and our research ethics.",
};

const QUESTIONS = [
  "How can mathematical models characterize individual differences in digital deception detection?",
  "How can adaptive learning systems identify users' weaknesses from limited behavioral observations?",
  "Can personalized educational recommendations improve training efficiency under different simulated learning assumptions?",
  "How can users improve discrimination ability without increasing unnecessary false alarms?",
  "How can confidence calibration inform personalized cybersecurity education?",
];

const FOUNDATIONS = [
  { name: "Signal Detection Theory", body: "A framework from psychophysics that separates the ability to distinguish two kinds of stimuli (sensitivity, d′) from the tendency to favor one response (criterion, c). Ideal for tasks where people judge messages as genuine or deceptive.", eq: "d′ = Z(H) − Z(F)" },
  { name: "Cognitive biases & decision-making", body: "Systematic patterns — such as deference to authority or reliance on familiarity — that make fast judgments efficient but exploitable. Deceptive messages are often designed around them.", eq: "fast ≠ careful" },
  { name: "Confidence calibration", body: "The match between how sure people feel and how often they are right. Well-calibrated learners know when to verify; overconfidence on misses is a specific training target.", eq: "gap = conf − acc" },
  { name: "Adaptive learning", body: "Systems that choose what a learner practices next based on their history. HumanFirewall v0.1 uses transparent rules; future versions may use statistical models.", eq: "next = f(history)" },
  { name: "Item Response Theory", body: "Psychometric models that place item difficulty and person ability on a common scale, e.g. P(correct) = 1 / (1 + e^−(θ − b)). A candidate approach for calibrating scenario difficulty.", eq: "P = σ(θ − b)" },
  { name: "Monte Carlo simulation", body: "Using many randomized synthetic runs to study how an algorithm behaves under stated assumptions — useful for comparing recommendation strategies before involving people.", eq: "E[x] ≈ (1/N) Σ xᵢ" },
  { name: "Transfer of learning", body: "Whether skills practiced in one setting carry over to new ones. The central open question for any simulator: does practice on fictional messages improve real-world judgment?", eq: "sim → real ?" },
];

const ROADMAP = [
  { stage: "Literature review", detail: "Survey published work on phishing susceptibility, SDT in security tasks, calibration and adaptive training. Replace every research TODO with verified citations." },
  { stage: "Public behavioral dataset exploration", detail: "Identify openly licensed datasets of human message judgments. No datasets are downloaded automatically or committed to the repository." },
  { stage: "Statistical modeling of decision-making", detail: "Fit SDT and IRT-style models to public data; examine individual differences and uncertainty." },
  { stage: "Synthetic-user simulation", detail: "Generate hypothetical learners with known parameters to test whether the learning engine recovers weaknesses and how quickly." },
  { stage: "Adaptive algorithm evaluation", detail: "Compare recommendation strategies under different simulated learning assumptions, reporting results as properties of the simulation only." },
  { stage: "Potential human-participant evaluation", detail: "Only after appropriate ethical review, informed consent procedures and data-protection planning are in place." },
];

export default function ResearchPage() {
  return (
    <>
      <SiteNav />
      <main id="main">
        <section className="surface-paper grain torn-bottom relative">
          <div className="bg-grid-paper absolute inset-0 opacity-50" aria-hidden />
          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
            <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">HumanFirewall Research Lab</p>
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">Working notes · v0.1</p>
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <h1 className="font-serif text-6xl leading-[0.92] sm:text-8xl">
                  The science of <em className="text-signal">trust</em>, worked in public.
                </h1>
              </div>
              <div className="self-end">
                <p className="text-lg leading-relaxed text-ink-soft">
                  HumanFirewall sits where cybersecurity meets computational cognitive science. This page lays out our foundations and our questions — and is explicit that <strong className="text-ink">no studies have been conducted yet</strong>.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {(["established", "proposed", "planned", "illustrative", "future"] as const).map((s) => (
                    <StatusTag key={s} status={s} />
                  ))}
                </div>
              </div>
            </div>

            <section aria-labelledby="questions" className="mt-20">
              <h2 id="questions" className="font-serif text-4xl">Research questions</h2>
              <ol className="mt-6 border-t border-ink">
                {QUESTIONS.map((q, i) => (
                  <li key={q} className="grid gap-3 border-b border-line-paper py-6 sm:grid-cols-[4rem_1fr_auto] sm:items-baseline">
                    <span className="font-serif text-2xl italic text-signal">Q{i + 1}</span>
                    <p className="font-serif text-2xl leading-snug">{q}</p>
                    <StatusTag status="proposed" />
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="foundations" className="mt-20">
              <h2 id="foundations" className="font-serif text-4xl">Scientific foundations</h2>
              <div className="mt-8 grid gap-x-10 gap-y-10 md:grid-cols-2">
                {FOUNDATIONS.map((f) => (
                  <div key={f.name} className="border-t border-line-paper pt-4">
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-xl font-semibold">{f.name}</h3>
                      <StatusTag status="established" className="shrink-0" />
                    </div>
                    <p className="mt-2 leading-relaxed text-ink-soft">{f.body}</p>
                    <p className="mt-3 -rotate-1 font-[family-name:var(--font-hand)] text-2xl text-signal">{f.eq}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </section>

        <section aria-labelledby="sdt-demo" className="bg-obsidian">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-[1fr_1.5fr]">
            <div>
              <FigLabel>Interactive · Signal Detection Theory</FigLabel>
              <h2 id="sdt-demo" className="mt-4 text-4xl font-semibold tracking-[-0.03em] text-cream">Threshold vs. discrimination</h2>
              <div className="mt-3"><StatusTag status="illustrative" /></div>
              <p className="mt-6 leading-relaxed text-muted">
                Each curve shows how much &ldquo;this seems deceptive&rdquo; evidence a hypothetical person perceives for legitimate and fraudulent messages. Anything to the right of the threshold gets flagged.
              </p>
              <ul className="mt-5 space-y-3 text-sm leading-relaxed text-muted">
                <li><span className="text-cream">Move the threshold</span> and hits and false alarms rise or fall together. That&apos;s a change in caution (criterion), not skill.</li>
                <li><span className="text-cream">Increase d′</span> and the curves separate: you can catch more scams <em>and</em> raise fewer false alarms. That&apos;s what learning should do.</li>
              </ul>
              <p className="mt-6 rounded-lg border border-line p-4 text-xs leading-relaxed text-faint">
                Model: legitimate evidence ~ N(0, 1), fraudulent ~ N(d′, 1). Hit rate = 1 − Φ(t − d′); false-alarm rate = 1 − Φ(t); c = t − d′/2. Computed with the same functions (lib/scoring) that power the dashboard. Hypothetical — not measured human data.
              </p>
            </div>
            <div className="rounded-[14px] border border-line bg-obsidian-2 p-5 sm:p-7">
              <SdtExplorer presets />
            </div>
          </div>
        </section>

        <section className="surface-paper grain torn-top relative">
          <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6">
            <section aria-labelledby="roadmap">
              <h2 id="roadmap" className="font-serif text-4xl">Research roadmap</h2>
              <ol className="mt-8 grid gap-px overflow-hidden border border-ink bg-ink md:grid-cols-3">
                {ROADMAP.map((r, i) => (
                  <li key={r.stage} className="bg-paper p-6">
                    <p className="font-mono text-[0.7rem] text-ink-soft">Stage {i + 1}</p>
                    <h3 className="mt-2 font-serif text-2xl leading-tight">{r.stage}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{r.detail}</p>
                    <StatusTag status={i === 5 ? "future" : "planned"} className="mt-4" />
                  </li>
                ))}
              </ol>
              <p className="mt-6 max-w-3xl border-l-2 border-signal pl-4 leading-relaxed text-ink-soft">
                Results from synthetic users describe how algorithms behave under the assumptions we choose. <strong className="text-ink">Simulated improvement does not establish that real people learn more effectively.</strong> Only carefully designed, ethically reviewed studies could address that.
              </p>
            </section>

            <div className="mt-20 grid gap-12 lg:grid-cols-2">
              <section aria-labelledby="ethics">
                <h2 id="ethics" className="font-serif text-4xl">Research ethics</h2>
                <div className="mt-5 space-y-4 leading-relaxed text-ink-soft">
                  <p>HumanFirewall currently collects no research data. Training results stay in each visitor&apos;s browser and are never transmitted.</p>
                  <p>Any formal study involving human participants would require appropriate institutional ethical review and informed consent <em>before</em> recruitment or data collection begins, along with a data-protection plan, clear withdrawal rights and age-appropriate safeguards.</p>
                  <p>Learning profiles describe performance on training tasks. They are not psychological diagnoses and should never be used to judge individuals.</p>
                </div>
              </section>
              <section aria-labelledby="workspace">
                <h2 id="workspace" className="font-serif text-4xl">Open workspace</h2>
                <p className="mt-5 leading-relaxed text-ink-soft">
                  The repository includes a separate Python workspace (<code className="font-mono text-sm">research/</code>) with a reproducible synthetic SDT simulation that compares simulated rates with theoretical predictions. All generated data is labelled synthetic.
                </p>
                <h3 className="mt-8 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">References</h3>
                <ol className="mt-3 space-y-2 text-sm text-ink-soft">
                  {[SOURCES.stanislaw1999, SOURCES.hautus1995, SOURCES.nistPhishScale].map((s) => (
                    <li key={s.url}>
                      {s.authors} ({s.year}). <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-ink underline underline-offset-2 hover:text-signal">{s.title}</a>.
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
