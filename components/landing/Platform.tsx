import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FigLabel } from "@/components/ui/FigLabel";
import { Reveal } from "./Reveal";

const ITEMS = [
  {
    n: "01",
    href: "/simulation",
    title: "Simulation Lab",
    body: "A realistic, fictional email workspace. Open messages, expand sender details, inspect inert links and attachments, consult a trusted-contact directory, and decide — without a clock.",
    figure: "Inbox · message · decision",
    art: (
      <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
        <rect x="1" y="1" width="238" height="138" rx="6" fill="none" stroke="#f3f0e7" strokeOpacity="0.25" />
        <line x1="50" y1="1" x2="50" y2="139" stroke="#f3f0e7" strokeOpacity="0.15" />
        <line x1="120" y1="1" x2="120" y2="139" stroke="#f3f0e7" strokeOpacity="0.15" />
        {[16, 34, 52, 70, 88].map((y, i) => (
          <rect key={y} x="58" y={y} width="54" height="10" rx="2" fill={i === 1 ? "#ff6333" : "#f3f0e7"} fillOpacity={i === 1 ? 0.8 : 0.1} />
        ))}
        <rect x="130" y="16" width="90" height="8" rx="2" fill="#f3f0e7" fillOpacity="0.35" />
        {[34, 44, 54, 64].map((y) => <rect key={y} x="130" y={y} width={y === 64 ? 60 : 98} height="4" rx="2" fill="#f3f0e7" fillOpacity="0.15" />)}
        <rect x="130" y="80" width="56" height="8" rx="4" fill="none" stroke="#ff6333" strokeDasharray="3 2" />
        <rect x="130" y="112" width="40" height="14" rx="7" fill="#f3f0e7" fillOpacity="0.2" />
        <rect x="176" y="112" width="40" height="14" rx="7" fill="#ff6333" fillOpacity="0.5" />
      </svg>
    ),
  },
  {
    n: "02",
    href: "/dashboard",
    title: "Personalized learning",
    body: "A transparent, rule-based engine updates a local skill profile after every decision and recommends what to practice next — with a plain-language reason for every suggestion.",
    figure: "Skill profile · recommendations",
    art: (
      <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
        {[1, 0.66, 0.33].map((s) => (
          <polygon key={s} points={[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = (Math.PI * 2 * i) / 7 - Math.PI / 2; return `${120 + Math.cos(a) * 60 * s},${70 + Math.sin(a) * 60 * s}`; }).join(" ")} fill="none" stroke="#f3f0e7" strokeOpacity="0.18" />
        ))}
        <polygon points={[0.9, 0.5, 0.75, 0.4, 0.85, 0.6, 0.7].map((v, i) => { const a = (Math.PI * 2 * i) / 7 - Math.PI / 2; return `${120 + Math.cos(a) * 60 * v},${70 + Math.sin(a) * 60 * v}`; }).join(" ")} fill="#ff6333" fillOpacity="0.2" stroke="#ff6333" />
      </svg>
    ),
  },
  {
    n: "03",
    href: "/academy",
    title: "Academy",
    body: "Short, accessible, research-informed lessons on sender identity, links, urgency, authority, sensitive information, verification — and the mathematics behind your dashboard.",
    figure: "Lessons · references · takeaways",
    art: (
      <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
        <rect x="60" y="8" width="120" height="124" rx="3" fill="#f3f0e7" fillOpacity="0.9" />
        <rect x="72" y="22" width="70" height="8" rx="1" fill="#15171a" />
        {[40, 48, 56, 64, 80, 88, 96, 104].map((y) => <rect key={y} x="72" y={y} width={y % 16 === 0 ? 80 : 96} height="3" rx="1" fill="#15171a" fillOpacity="0.35" />)}
        <rect x="68" y="76" width="2" height="34" fill="#ff6333" />
      </svg>
    ),
  },
  {
    n: "04",
    href: "/research",
    title: "Research Lab",
    body: "Proposed research questions, the scientific foundations behind them, and an interactive model of Signal Detection Theory — clearly separating established science from plans.",
    figure: "Models · questions · ethics",
    art: (
      <svg viewBox="0 0 240 140" className="h-full w-full" aria-hidden>
        <path d="M10 120 C 60 120 70 30 100 30 S 140 120 190 120" fill="none" stroke="#f3f0e7" strokeOpacity="0.6" />
        <path d="M50 120 C 100 120 110 30 140 30 S 180 120 230 120" fill="none" stroke="#ff6333" />
        <line x1="124" y1="18" x2="124" y2="124" stroke="#a3ffbf" strokeDasharray="3 3" />
        <line x1="4" y1="120" x2="236" y2="120" stroke="#f3f0e7" strokeOpacity="0.2" />
      </svg>
    ),
  },
];

export function Platform() {
  return (
    <section aria-labelledby="platform-title" className="relative bg-graphite grain grain-dark">
      <div className="relative z-[2] mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <FigLabel>Fig. 03 — Platform components</FigLabel>
            <h2 id="platform-title" className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-cream sm:text-5xl">
              Four instruments. One practice.
            </h2>
          </div>
          <p className="max-w-sm text-muted">Each part is designed to work alone and together: practice produces data, data shapes recommendations, recommendations point to lessons.</p>
        </div>

        <ul className="mt-16 border-t border-line">
          {ITEMS.map((item, i) => (
            <li key={item.n} className="border-b border-line">
              <Reveal delay={i * 0.05}>
                <Link href={item.href} className="group grid items-center gap-6 py-10 md:grid-cols-[4rem_1fr_minmax(0,18rem)] md:gap-10">
                  <span className="font-mono text-sm text-signal">{item.n}</span>
                  <div>
                    <h3 className="flex items-center gap-2 text-2xl font-semibold tracking-[-0.02em] text-cream sm:text-3xl">
                      {item.title}
                      <ArrowUpRight className="size-5 text-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal" aria-hidden />
                    </h3>
                    <p className="mt-3 max-w-xl leading-relaxed text-muted">{item.body}</p>
                  </div>
                  <figure className="hidden md:block">
                    <div className="aspect-[12/7] rounded-md border border-line bg-obsidian/60 p-3 transition-colors group-hover:border-line-strong">{item.art}</div>
                    <figcaption className="mt-2 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-faint">{item.figure}</figcaption>
                  </figure>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
