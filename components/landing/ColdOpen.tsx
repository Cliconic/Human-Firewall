"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, Mail, ShieldCheck, ShieldAlert, PhoneCall } from "lucide-react";
import { useState } from "react";
import { getScenario, getContact } from "@/data/scenarios";
import type { EvidenceLocation } from "@/lib/types";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { EmailMessage } from "@/components/simulation/EmailMessage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { FigLabel } from "@/components/ui/FigLabel";
import { cn } from "@/components/ui/cn";
import { NetworkCanvas } from "./NetworkCanvas";

const DEMO_ID = "benefits-portal-subdomain";

type Phase = "notify" | "open" | "feedback";

/**
 * Interactive cold open: notification → realistic email → decision → feedback.
 * The demo does not write to the learning profile; it's a taste of the Simulation Lab.
 */
export function ColdOpen() {
  const scenario = getScenario(DEMO_ID)!;
  const contact = getContact(scenario.debrief.verificationOutcome.contactId)!;
  const [phase, setPhase] = useState<Phase>("notify");
  const [verified, setVerified] = useState(false);
  const [decision, setDecision] = useState<"legitimate" | "suspicious" | null>(null);
  const [inspected, setInspected] = useState<Set<string>>(new Set());

  const evaluation = decision ? evaluateDecision(scenario.isFraudulent, decision) : null;
  const highlights: Partial<Record<EvidenceLocation, number[]>> = {};
  if (phase === "feedback") {
    scenario.debrief.evidence.forEach((e, i) => {
      if (e.location === "context") return;
      (highlights[e.location] ??= []).push(i + 1);
    });
  }

  const decide = (d: "legitimate" | "suspicious") => {
    setDecision(d);
    setPhase("feedback");
  };

  return (
    <section aria-label="Interactive introduction" className="relative isolate min-h-[100svh] overflow-hidden bg-obsidian bg-grid-dark">
      <NetworkCanvas className={cn("absolute inset-0 -z-10 size-full transition-opacity duration-700", phase !== "notify" && "opacity-35")} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,13,16,0.35)_55%,rgba(11,13,16,0.92)_100%)]" />

      <div className="mx-auto flex min-h-[100svh] max-w-7xl flex-col px-4 pb-10 pt-24 sm:px-6">
        <div className="flex items-center justify-between">
          <FigLabel>Fig. 01 — Human decision boundary</FigLabel>
          <FigLabel className="hidden sm:block">Simulation / 001 · fictional message</FigLabel>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <AnimatePresence mode="wait">
            {phase === "notify" && (
              <motion.div
                key="notify"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative isolate flex w-full max-w-xl flex-col items-center text-center"
              >
                <motion.button
                  type="button"
                  onClick={() => setPhase("open")}
                  layoutId="mail-surface"
                  initial={{ rotate: -1.5 }}
                  animate={{ rotate: 0 }}
                  whileHover={{ y: -3 }}
                  className="group relative w-full max-w-sm rounded-[18px] bg-paper px-8 py-9 text-ink shadow-[0_30px_80px_-20px_rgba(255,99,51,0.35)]"
                  aria-label="Open the new training message"
                >
                  <span aria-hidden className="absolute right-5 top-5 size-2.5 rounded-full bg-signal">
                    <span className="absolute inset-0 animate-ping rounded-full bg-signal/70" />
                  </span>
                  <Mail className="mx-auto size-14 stroke-[1.5]" aria-hidden />
                  <span className="mt-5 block font-mono text-sm font-semibold uppercase tracking-[0.32em]">1 new message</span>
                  <span className="mt-2 block text-xs text-ink-soft">Training simulation · Brightline Mail</span>
                </motion.button>
                <div aria-hidden className="pointer-events-none absolute left-1/2 top-[52%] -z-10 h-[340px] w-[min(760px,100vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(11,13,16,0.92)_0%,rgba(11,13,16,0.6)_45%,transparent_72%)]" />
                <h1 className="mt-12 text-balance text-5xl font-semibold tracking-[-0.04em] text-cream sm:text-7xl">You&apos;ve got mail.</h1>
                <p className="mt-4 text-lg text-muted">One message. One decision. What would you do?</p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <Button size="lg" variant="paper" onClick={() => setPhase("open")}>
                    <Mail className="size-4" aria-hidden /> Open message
                  </Button>
                  <a href="#mission" className="px-3 py-2 text-sm text-muted underline-offset-4 hover:text-cream hover:underline">
                    Skip intro
                  </a>
                </div>
              </motion.div>
            )}

            {phase !== "notify" && (
              <motion.div
                key="mail"
                layoutId="mail-surface"
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="grid w-full max-w-6xl gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]"
              >
                {/* Neutral mail window */}
                <div className="overflow-hidden rounded-[14px] border border-black/10 bg-mail-panel text-mail-text shadow-2xl shadow-black/60">
                  <div className="flex items-center gap-2 border-b border-mail-line bg-mail-bg px-4 py-2.5">
                    <span className="size-2.5 rounded-full bg-[#d5d8dc]" />
                    <span className="size-2.5 rounded-full bg-[#d5d8dc]" />
                    <span className="size-2.5 rounded-full bg-[#d5d8dc]" />
                    <span className="ml-3 font-[family-name:var(--font-mail)] text-[0.78rem] text-mail-muted">
                      Brightline Mail — Inbox · <span className="rounded bg-mail-line px-1.5 py-0.5">Training</span>
                    </span>
                  </div>
                  <div className="max-h-[62vh] overflow-y-auto p-5 sm:p-7">
                    <EmailMessage
                      content={scenario.content}
                      compact
                      highlights={phase === "feedback" ? highlights : undefined}
                      onAction={(a) => setInspected((s) => new Set(s).add(a.split(":")[0]!))}
                    />
                  </div>
                </div>

                {/* Decision / feedback rail */}
                <div className="flex flex-col">
                  <AnimatePresence mode="wait">
                    {phase === "open" ? (
                      <motion.div key="decide" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ delay: 0.25 }} className="rounded-[14px] border border-line bg-obsidian/80 p-6 backdrop-blur">
                        <FigLabel>You are Alex Morgan, a designer</FigLabel>
                        <p className="mt-3 text-[0.95rem] leading-relaxed text-cream/90">{scenario.context}</p>
                        <p className="mt-4 text-sm text-muted">
                          Tip: expand the sender&apos;s <em>details</em>, and hover or tap the link to see where it leads.
                        </p>
                        {verified && (
                          <div className="mt-4 rounded-lg border border-line bg-graphite p-4 text-sm">
                            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">
                              {contact.name} · {contact.channel}
                            </p>
                            <p className="mt-2 text-cream">{scenario.debrief.verificationOutcome.response}</p>
                          </div>
                        )}
                        <div className="mt-6 grid gap-2">
                          <Button variant="secondary" className="justify-start" onClick={() => decide("legitimate")}>
                            <ShieldCheck className="size-4" aria-hidden /> It looks legitimate
                          </Button>
                          <Button variant="secondary" className="justify-start" onClick={() => decide("suspicious")}>
                            <ShieldAlert className="size-4" aria-hidden /> Report it as suspicious
                          </Button>
                          {!verified && (
                            <Button variant="ghost" className="justify-start" onClick={() => setVerified(true)}>
                              <PhoneCall className="size-4" aria-hidden /> Not sure — ask {contact.name} in team chat first
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div key="feedback" initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.45 }} className="rounded-[14px] border border-line bg-obsidian/90 p-6 backdrop-blur">
                        <p className={cn("font-mono text-[0.7rem] uppercase tracking-[0.14em]", evaluation?.correct ? "text-verified" : "text-signal")}>
                          {evaluation?.correct ? "Good catch" : "Easy to miss"} · this message was a credential lure
                        </p>
                        <h2 className="mt-3 font-serif text-4xl leading-[1.05] text-cream">Not everything is what it seems.</h2>
                        <ol className="mt-5 space-y-3 text-sm">
                          {scenario.debrief.evidence.map((e, i) => (
                            <li key={e.cue} className="flex gap-3">
                              <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-signal font-mono text-[0.65rem] font-semibold text-obsidian">{i + 1}</span>
                              <span>
                                <span className="font-medium text-cream">{e.cue}.</span> <span className="text-muted">{e.detail}</span>
                              </span>
                            </li>
                          ))}
                        </ol>
                        {inspected.has("inspect-link") || inspected.has("hover-link") ? (
                          <p className="mt-4 text-sm text-verified">You inspected the link — that&apos;s exactly the habit that reveals this one.</p>
                        ) : (
                          <p className="mt-4 text-sm text-muted">Next time, try inspecting the link before deciding — it gives this one away.</p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {phase === "feedback" && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }} className="mx-auto max-w-3xl pb-6 text-center">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-signal">Welcome to HumanFirewall</p>
              <p className="mt-3 text-balance text-2xl font-medium tracking-[-0.02em] text-cream sm:text-3xl">
                Train your judgment. Understand deception. Build digital confidence.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ButtonLink href="/simulation" size="lg">
                  Start training <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <a href="#mission" className="inline-flex h-12 items-center gap-2 rounded-full border border-line-strong px-6 text-cream hover:bg-white/[0.04]">
                  Explore the science <ArrowDown className="size-4" aria-hidden />
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
