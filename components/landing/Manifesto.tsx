import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { FigLabel } from "@/components/ui/FigLabel";
import { Reveal } from "./Reveal";

const STAGES = [
  {
    n: "01",
    title: "Experience",
    body: "Step into a realistic, fictional inbox. Inspect senders, links and attachments. Decide — or verify through a trusted channel. No timers.",
    glyph: (
      <svg viewBox="0 0 120 70" className="h-16 w-auto" aria-hidden>
        <rect x="1" y="1" width="118" height="68" rx="5" fill="none" stroke="currentColor" strokeOpacity="0.4" />
        <line x1="34" y1="1" x2="34" y2="69" stroke="currentColor" strokeOpacity="0.25" />
        {[12, 24, 36, 48].map((y) => (
          <rect key={y} x="40" y={y} width={y === 24 ? 70 : 54} height="6" rx="2" fill={y === 24 ? "#ff6333" : "currentColor"} fillOpacity={y === 24 ? 0.9 : 0.18} />
        ))}
        {[12, 22, 32].map((y) => <rect key={y} x="7" y={y} width="20" height="4" rx="2" fill="currentColor" fillOpacity="0.25" />)}
      </svg>
    ),
  },
  {
    n: "02",
    title: "Understand",
    body: "Get feedback specific to the message: the evidence you could have used, the cognitive pressure it applied, and how to verify it safely.",
    glyph: (
      <svg viewBox="0 0 120 70" className="h-16 w-auto" aria-hidden>
        <rect x="8" y="8" width="70" height="54" rx="4" fill="none" stroke="currentColor" strokeOpacity="0.4" />
        <rect x="16" y="18" width="40" height="6" rx="2" fill="none" stroke="#ff6333" strokeDasharray="3 2" />
        <rect x="16" y="36" width="52" height="6" rx="2" fill="currentColor" fillOpacity="0.18" />
        <circle cx="62" cy="16" r="5" fill="#ff6333" />
        <path d="M86 20h26M86 32h20M86 44h24" stroke="currentColor" strokeOpacity="0.35" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "Strengthen",
    body: "Your local learning profile tracks which skills you've practiced and recommends lessons and scenarios that target what you've missed.",
    glyph: (
      <svg viewBox="0 0 120 70" className="h-16 w-auto" aria-hidden>
        <polygon points="60,6 92,24 88,56 60,64 32,56 28,24" fill="none" stroke="currentColor" strokeOpacity="0.3" />
        <polygon points="60,18 80,28 78,50 60,52 42,48 40,30" fill="#ff6333" fillOpacity="0.25" stroke="#ff6333" />
        <circle cx="60" cy="35" r="1.5" fill="currentColor" />
      </svg>
    ),
  },
];

export function Manifesto() {
  return (
    <section id="mission" aria-labelledby="mission-title" className="relative scroll-mt-16 border-t border-line bg-obsidian">
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr] lg:items-end">
          <Reveal>
            <FigLabel>Mission · Learn to think before you click</FigLabel>
            <h2 id="mission-title" className="mt-5 text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-cream sm:text-6xl lg:text-7xl">
              Can you trust what you see, hear, and read?
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-lg leading-relaxed text-muted">
              Build real-world digital judgment through immersive simulations, personalized learning, and the science of human decision-making.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-faint">
              Think of it as a flight simulator for digital deception: practice in a safe, fictional environment, see exactly what you missed, and build skills that transfer.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/simulation" size="lg">
                Start training <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="#science" variant="secondary" size="lg">
                Explore the science
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        <div className="mt-24">
          <FigLabel>Fig. 02 — How HumanFirewall works</FigLabel>
          <ol className="relative mt-8 grid gap-0 border-y border-line md:grid-cols-3">
            {STAGES.map((s, i) => (
              <li key={s.n} className={`relative py-10 md:px-8 ${i > 0 ? "border-t border-line md:border-l md:border-t-0" : "md:pl-0"}`}>
                <Reveal delay={i * 0.12}>
                  <div className="flex items-center justify-between text-cream">
                    <span className="font-mono text-sm text-signal">{s.n}</span>
                    {s.glyph}
                  </div>
                  <h3 className="mt-8 text-2xl font-semibold tracking-[-0.02em] text-cream">{s.title}</h3>
                  <p className="mt-3 max-w-sm leading-relaxed text-muted">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
