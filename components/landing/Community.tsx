import { Reveal } from "./Reveal";

const AUDIENCES = [
  { who: "Students", why: "Building habits early, before high-stakes accounts multiply." },
  { who: "Older adults", why: "Plain language, larger text, no timers, and scenarios about family and finances." },
  { who: "Families", why: "A shared vocabulary for talking about suspicious messages at home." },
  { who: "Schools", why: "Lessons and simulations that could support digital citizenship curricula." },
  { who: "Libraries", why: "A free, account-free tool suited to public computers and workshops." },
  { who: "Community organizations", why: "Material that could be adapted for local workshops and outreach." },
];

export function Community() {
  return (
    <section aria-labelledby="community-title" className="surface-paper grain torn-top relative">
      <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-3">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">Section C · Community mission</p>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-ink-soft">Open access</p>
        </div>
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-5">
            <h2 id="community-title" className="font-serif text-5xl leading-[0.95] sm:text-6xl">
              Digital judgment is a <em className="text-signal">public good.</em>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink-soft">
              Deception doesn&apos;t only target security professionals. HumanFirewall is being built to be free, private, and usable by anyone — from a teenager&apos;s first email account to a grandparent&apos;s banking app.
            </p>
            <p className="mt-6 border-l-2 border-ink pl-4 text-sm leading-relaxed text-ink-soft">
              The audiences listed here are intended future applications of the project. They are not current partners or users.
            </p>
          </Reveal>
          <div className="lg:col-span-7">
            <ul className="columns-1 gap-10 sm:columns-2">
              {AUDIENCES.map((a, i) => (
                <li key={a.who} className="mb-8 break-inside-avoid">
                  <Reveal delay={i * 0.05}>
                    <p className="font-mono text-[0.68rem] text-ink-soft">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-1 font-serif text-3xl">{a.who}</h3>
                    <p className="mt-2 leading-relaxed text-ink-soft">{a.why}</p>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
