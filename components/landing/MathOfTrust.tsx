import { FigLabel } from "@/components/ui/FigLabel";
import { SdtExplorer } from "@/components/research/SdtExplorer";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "./Reveal";

export function MathOfTrust() {
  return (
    <section aria-labelledby="math-title" className="relative border-b border-line bg-obsidian">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 py-24 sm:px-6 sm:py-32 lg:grid-cols-[1fr_1.3fr]">
        <Reveal>
          <FigLabel>Section B · The mathematics of trust</FigLabel>
          <h2 id="math-title" className="mt-5 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-cream sm:text-5xl">
            Flagging everything isn&apos;t the same as getting better.
          </h2>
          <p className="mt-6 leading-relaxed text-muted">
            Imagine someone who reports every message as suspicious. They catch every scam, but they also reject every real paycheck notice, security alert and message from a colleague.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Signal Detection Theory separates two things: how well you <span className="text-cream">tell real from fake</span> (sensitivity, d′) and where you <span className="text-cream">set your bar</span> (criterion, c). HumanFirewall&apos;s dashboard tracks both.
          </p>
          <p className="mt-6 text-sm text-faint">Try it: press &ldquo;Flag everything&rdquo; and watch the false alarm rate.</p>
          <ButtonLink href="/research" variant="secondary" className="mt-8">
            Open the Research Lab
          </ButtonLink>
        </Reveal>
        <Reveal delay={0.1} className="rounded-[14px] border border-line bg-obsidian-2 p-5 sm:p-7">
          <SdtExplorer showDPrime={false} presets initialDPrime={1.6} initialThreshold={0.8} />
        </Reveal>
      </div>
    </section>
  );
}
