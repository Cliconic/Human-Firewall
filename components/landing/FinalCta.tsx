import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { FigLabel } from "@/components/ui/FigLabel";
import { NetworkCanvas } from "./NetworkCanvas";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-obsidian bg-grid-dark">
      <NetworkCanvas className="absolute inset-0 -z-10 size-full opacity-40" density={0.6} />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(11,13,16,0.6)_0%,rgba(11,13,16,0.95)_70%)]" />
      <div className="mx-auto max-w-4xl px-4 py-28 text-center sm:px-6 sm:py-36">
        <FigLabel>Fig. 04 — The human layer</FigLabel>
        <h2 id="cta-title" className="mt-6 text-balance text-5xl font-semibold tracking-[-0.045em] text-cream sm:text-7xl">
          Learn to think before you click.
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted">
          Ten fictional messages. No account, no timer, nothing leaves your browser. About fifteen minutes.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/simulation" size="lg">
            Start training <ArrowRight className="size-4" aria-hidden />
          </ButtonLink>
          <ButtonLink href="/academy" variant="secondary" size="lg">
            Browse the Academy
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
