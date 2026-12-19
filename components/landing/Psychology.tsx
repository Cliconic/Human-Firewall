import { HalftoneHead } from "./HalftoneHead";
import { Reveal } from "./Reveal";

const CONCEPTS = [
  { n: "i.", title: "Attention is limited", body: "We can't scrutinize everything. Deceptive messages are built to blend into the hundreds of routine ones we skim each week." },
  { n: "ii.", title: "Authority bias", body: "Requests that appear to come from a boss, a bank or an agency feel harder to question — so attackers borrow their names." },
  { n: "iii.", title: "Time pressure", body: "Deadlines and threats push us from slow, deliberate checking toward fast, intuitive reactions." },
  { n: "iv.", title: "Uncertainty", body: "Most messages aren't obviously real or fake. Good judgment means knowing when you don't know — and verifying." },
  { n: "v.", title: "Decision-making", body: "Every choice trades two kinds of error: trusting a fake, or rejecting something real. Both have costs." },
];

/** Handwritten research annotation. Every formula here is used elsewhere in the product. */
function Note({ children, className, rotate = 0, delay = 0 }: { children: React.ReactNode; className?: string; rotate?: number; delay?: number }) {
  return (
    <Reveal delay={delay} rotate={rotate} className={`absolute font-[family-name:var(--font-hand)] text-ink ${className ?? ""}`}>
      {children}
    </Reveal>
  );
}

export function Psychology() {
  return (
    <section id="science" aria-labelledby="science-title" className="surface-paper grain torn-top torn-bottom relative scroll-mt-16">
      <div className="bg-grid-paper absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">Section A · Cognitive science</p>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">The science of digital deception</p>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 id="science-title" className="font-serif text-5xl leading-[0.95] tracking-[-0.02em] sm:text-7xl lg:text-[5.5rem]">
                The psychology <em className="text-signal">of deception</em>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink">
                Scams don&apos;t exploit computers. They exploit the ordinary shortcuts every human mind uses to get through a busy day.
              </p>
            </Reveal>

            <div className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
              {CONCEPTS.map((c, i) => (
                <Reveal key={c.title} delay={0.05 * i}>
                  <div className="border-t border-line-paper pt-4">
                    <p className="font-serif text-lg italic text-signal">{c.n}</p>
                    <h3 className="mt-1 text-lg font-semibold">{c.title}</h3>
                    <p className="mt-2 leading-relaxed text-ink-soft">{c.body}</p>
                  </div>
                </Reveal>
              ))}
              <Reveal delay={0.3}>
                <div className="torn-fragment bg-ink p-6 text-paper">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.16em] text-paper/60">Key idea</p>
                  <p className="mt-2 font-serif text-2xl leading-tight">
                    Better security education improves <em className="text-signal">discrimination</em> — not just suspicion.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          <div className="relative min-h-[560px] lg:col-span-5">
            <Reveal className="absolute inset-x-0 top-6 mx-auto w-full max-w-[420px]">
              <HalftoneHead className="h-auto w-full" />
            </Reveal>
            <Note className="left-0 top-0 text-2xl sm:text-3xl" rotate={-4} delay={0.2}>
              d′ = Z(H) − Z(F)
            </Note>
            <Note className="right-0 top-24 max-w-[11rem] text-lg leading-tight" rotate={3} delay={0.3}>
              <span className="text-signal">↙</span> sensitivity: how well real & fake are told apart
            </Note>
            <Note className="bottom-28 left-2 text-xl sm:text-2xl" rotate={-2} delay={0.4}>
              c = −½ [Z(H) + Z(F)]
            </Note>
            <Note className="bottom-16 left-6 text-base text-ink-soft" rotate={-2} delay={0.45}>
              criterion — the tendency to flag vs. trust
            </Note>
            <Note className="bottom-0 right-0 text-lg sm:text-xl" rotate={2} delay={0.5}>
              P(fraud | cue) = P(cue | fraud)·P(fraud) / P(cue)
            </Note>
            <Reveal delay={0.35} rotate={4} className="torn-fragment absolute right-2 top-[44%] hidden w-44 bg-white p-3 shadow-md sm:block">
              <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ink-soft">Exhibit B · subject line</p>
              <p className="mt-1 font-serif text-lg leading-tight">&ldquo;Action required: confirm before payroll closes&rdquo;</p>
              <p className="mt-1 font-[family-name:var(--font-hand)] text-base text-signal">urgency + authority</p>
            </Reveal>
          </div>
        </div>

        <p className="mt-16 max-w-3xl border-l-2 border-signal pl-4 text-sm leading-relaxed text-ink-soft">
          These are well-established concepts from cognitive psychology and decision science. HumanFirewall uses them to explain your decisions — not to diagnose you. Your learning profile describes performance on training tasks, never personality.
        </p>
      </div>
    </section>
  );
}
