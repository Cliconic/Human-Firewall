"use client";

import { AnimatePresence, motion, useAnimate, type Variants } from "motion/react";
import { ArrowDown, ArrowRight, Mail, ShieldCheck, ShieldAlert, PhoneCall, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { getScenario, getContact } from "@/data/scenarios";
import type { EvidenceLocation } from "@/lib/types";
import { evaluateDecision } from "@/lib/scoring/outcome";
import { EmailMessage } from "@/components/simulation/EmailMessage";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { usePrefersReducedMotion } from "@/components/ui/Providers";
import { fireConfettiFrom } from "@/components/ui/confetti";
import { usePreferences } from "@/lib/storage/hooks";
import type { EvidenceNote } from "@/components/simulation/EmailMessage";
import { NetworkCanvas, type NetworkCanvasHandle } from "./NetworkCanvas";
import { canAutoplay, playArrival, playCorrect, playIncorrect, unlockAudio } from "@/components/ui/sound";

const DEMO_ID = "benefits-portal-subdomain";

/** notify → open (email + choices) → feedback (markers + takeaway) → done (dimmed email, Start training). */
type Phase = "notify" | "open" | "feedback" | "done";

/** The one-sentence takeaway shown after the demo decision. */
/** probing: checking whether audio may autoplay · gate: waiting for a first click · go: run the arrival. */
type Start = "probing" | "gate" | "go";

/** Handwritten "inner voice" notes pointing at parts of the demo email (data-anchor targets). */
const NOTES: { anchor: string; text: string }[] = [
  { anchor: "sender-details", text: "who actually sent this? peek at the details" },
  { anchor: "body-1", text: "wait… nobody mentioned a new payroll provider at last week's all-hands." },
  { anchor: "body-2", text: "my login and my bank details?" },
  { anchor: "link-0", text: "where does this actually go? hover before you click." },
];

/** Delay before the notification drops in, and the slam's duration (seconds). */
const SLAM_DELAY = 0.55;
const SLAM_DURATION = 0.38;
const HEADLINE = ["You've", "got", "mail."];

/** Each revealed element gets its own delay (seconds after impact) via `custom`. */
const reveal: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(10px)" },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { delay, duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  }),
};
const wordReveal: Variants = {
  hidden: { opacity: 0, y: 60, scale: 1.25, filter: "blur(12px)" },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] },
  }),
};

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

  // Arrival sequence: slam → impact (shake, glow, bell, shockwave) → staggered text.
  const reduceMotion = usePrefersReducedMotion();
  const canvasCtl = useRef<NetworkCanvasHandle | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLButtonElement>(null);
  const [shakeScope, animateShake] = useAnimate<HTMLDivElement>();
  const [impacts, setImpacts] = useState(0);
  const [start, setStart] = useState<Start>("probing");
  const [slamDelay, setSlamDelay] = useState(SLAM_DELAY);
  const [settled, setSettled] = useState(false);
  const [mailVersion, setMailVersion] = useState(0); // bumps when the email's layout may change
  const mailBodyRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const mailWindowRef = useRef<HTMLDivElement>(null);
  const { preferences, hydrated, setPreferences } = usePreferences();
  const soundPref = preferences.soundEffects !== false;
  const [sound, setSound] = useState<"unknown" | "on" | "blocked" | "muted">("unknown");
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const impact = useCallback(
    async (withSound: boolean) => {
      setImpacts((n) => n + 1);
      const section = sectionRef.current?.getBoundingClientRect();
      const card = cardRef.current?.getBoundingClientRect();
      if (section && card) {
        const x = card.left + card.width / 2 - section.left;
        const y = card.top + card.height / 2 - section.top;
        canvasCtl.current?.shockwave(x, y, 1);
        window.setTimeout(() => canvasCtl.current?.shockwave(x, y, 0.5), 260);
      }
      if (!reduceMotion && shakeScope.current) {
        void animateShake(
          shakeScope.current,
          { x: [0, -14, 11, -8, 5, -2, 0], y: [0, 7, -6, 4, -2, 1, 0] },
          { duration: 0.5, ease: "easeOut" },
        );
      }
      if (withSound && soundRef.current !== "muted") {
        const played = await playArrival();
        setSound(played ? "on" : "blocked");
      }
    },
    [animateShake, reduceMotion, shakeScope],
  );

  const onSoundButton = async () => {
    if (sound === "on") {
      setSound("muted");
      soundRef.current = "muted";
      setPreferences({ soundEffects: false }); // remembered, and shared with the Preferences menu
      return;
    }
    setPreferences({ soundEffects: true });
    // A click is a user gesture, so audio can start now; replay the arrival with sound.
    const ok = await unlockAudio();
    soundRef.current = ok ? "on" : "blocked";
    setSound(ok ? "on" : "blocked");
    if (ok) void impact(true);
  };

  // Browsers block audio until the visitor interacts. If sound can start now, slam
  // immediately; otherwise wait for one click/keypress so the bell lands with the slam.
  // Visitors who turned sound effects off never see the gate.
  useEffect(() => {
    if (!hydrated) return;
    let alive = true;
    if (!soundPref) {
      setSound("muted");
      soundRef.current = "muted";
      setStart((s) => (s === "probing" ? "go" : s));
      return;
    }
    void canAutoplay().then((ok) => {
      if (alive) setStart((s) => (s === "probing" ? (ok ? "go" : "gate") : s));
    });
    return () => {
      alive = false;
    };
  }, [hydrated, soundPref]);

  const begin = useCallback(() => {
    void unlockAudio(); // must run inside the gesture
    setSlamDelay(0.15);
    setStart("go");
  }, []);

  useEffect(() => {
    if (start !== "gate") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey) return;
      begin();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, begin]);

  // Annotations are measured once the card-to-window morph has finished.
  useEffect(() => {
    if (phase !== "open") return;
    const id = window.setTimeout(() => setSettled(true), 700);
    return () => window.clearTimeout(id);
  }, [phase]);

  const revealed = impacts > 0;
  const t0 = 0.15; // first word, seconds after impact
  const step = 0.16;
  const afterHeadline = t0 + HEADLINE.length * step;

  const evaluation = decision ? evaluateDecision(scenario.isFraudulent, decision) : null;
  // Clues shown as hover markers on the email. "Context" clues (about what Alex
  // already knows) attach to the body, where the borrowed context appears.
  const evidence: Partial<Record<EvidenceLocation, EvidenceNote[]>> = {};
  if (phase === "feedback" || phase === "done") {
    for (const e of scenario.debrief.evidence) {
      const loc = e.location === "context" ? "body" : e.location;
      (evidence[loc] ??= []).push({ cue: e.cue, detail: e.detail });
    }
  }

  const decide = (d: "legitimate" | "suspicious", button: HTMLElement) => {
    setDecision(d);
    setPhase("feedback");
    if (evaluateDecision(scenario.isFraudulent, d).correct) {
      fireConfettiFrom(button);
      void playCorrect();
    } else {
      void playIncorrect();
    }
    window.setTimeout(() => feedbackRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 350);
  };

  const finishReview = () => {
    setPhase("done");
    window.setTimeout(() => mailWindowRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };

  return (
    <section ref={sectionRef} aria-label="Interactive introduction" className="relative isolate min-h-[100svh] overflow-hidden bg-obsidian bg-grid-dark">
      <NetworkCanvas controlRef={canvasCtl} className={cn("absolute inset-0 -z-10 size-full transition-opacity duration-700", phase !== "notify" && "opacity-35")} />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(11,13,16,0.35)_55%,rgba(11,13,16,0.92)_100%)]" />

      <AnimatePresence>
        {start === "gate" && (
          <motion.button
            key="gate"
            type="button"
            onClick={begin}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
            className="absolute inset-0 z-20 grid cursor-pointer place-items-center focus-visible:outline-none"
            aria-label="Begin the introduction (with sound)"
          >
            <span className="flex flex-col items-center gap-4">
              <span aria-hidden className="relative grid size-14 place-items-center rounded-full border border-signal/60">
                <span className="absolute inset-0 animate-ping rounded-full border border-signal/50" />
                <Volume2 className="size-5 text-signal" />
              </span>
              <span className="font-mono text-[0.72rem] uppercase tracking-[0.28em] text-cream/80">Click anywhere to begin</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {phase === "notify" && (
        <motion.button
          type="button"
          onClick={onSoundButton}
          initial={{ opacity: 0 }}
          animate={{ opacity: revealed ? 1 : 0 }}
          transition={{ delay: revealed ? afterHeadline + 0.9 : 0, duration: 0.4 }}
          className="absolute bottom-6 right-4 z-10 grid size-10 place-items-center rounded-full border border-line-strong bg-obsidian/70 text-muted backdrop-blur hover:text-cream sm:right-6"
          aria-label={sound === "on" ? "Mute sound" : "Play the arrival with sound"}
          title={sound === "on" ? "Mute" : "Sound on"}
        >
          {sound === "on" ? <Volume2 className="size-4" aria-hidden /> : <VolumeX className="size-4" aria-hidden />}
          {sound === "blocked" && <span aria-hidden className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-signal" />}
        </motion.button>
      )}

      <div ref={shakeScope} className="mx-auto flex min-h-[100svh] max-w-7xl flex-col px-4 pb-10 pt-24 sm:px-6">
        <div className={cn("flex flex-1 justify-center py-8", phase === "notify" ? "items-center" : "items-start")}>
          <AnimatePresence mode="wait">
            {phase === "notify" && (
              <motion.div
                key="notify"
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4 }}
                className="relative isolate flex w-full max-w-xl flex-col items-center text-center"
              >
                <motion.button
                  ref={cardRef}
                  type="button"
                  onClick={() => setPhase("open")}
                  layoutId="mail-surface"
                  initial={{ opacity: 0, scale: 2.8, y: -60, rotate: -7 }}
                  animate={start === "go" ? { opacity: 1, scale: 1, y: 0, rotate: 0 } : { opacity: 0, scale: 2.8, y: -60, rotate: -7 }}
                  transition={{ delay: slamDelay, duration: SLAM_DURATION, ease: [0.7, 0, 0.9, 0.3] }}
                  onAnimationComplete={() => {
                    if (start === "go" && impacts === 0) void impact(true);
                  }}
                  whileHover={{ y: -3 }}
                  className="group relative w-full max-w-sm rounded-[18px] bg-paper px-8 py-9 text-ink"
                  aria-label="Open the new message"
                >
                  {/* Steady red glow once landed, plus a hard flash on every impact */}
                  {revealed && <span aria-hidden className="hf-alert-glow pointer-events-none absolute -inset-px rounded-[18px]" />}
                  <motion.span
                    key={`flash-${impacts}`}
                    aria-hidden
                    initial={{ opacity: impacts ? 1 : 0 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                    className="pointer-events-none absolute -inset-px rounded-[18px] shadow-[0_0_0_3px_rgb(255,64,40),0_0_60px_18px_rgba(255,56,36,0.85),0_0_180px_60px_rgba(255,80,40,0.45)]"
                  />
                  <motion.span
                    key={`squash-${impacts}`}
                    className="relative block"
                    animate={impacts ? { scale: [1, 0.94, 1.03, 1] } : undefined}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                  >
                    <span aria-hidden className="absolute -right-3 -top-4 size-2.5 rounded-full bg-signal">
                      {revealed && <span className="absolute inset-0 animate-ping rounded-full bg-signal/70" />}
                    </span>
                    <Mail className="mx-auto size-14 stroke-[1.5]" aria-hidden />
                    <span className="mt-5 block font-mono text-sm font-semibold uppercase tracking-[0.32em]">1 new message</span>
                  </motion.span>
                </motion.button>
                <div aria-hidden className="pointer-events-none absolute left-1/2 top-[52%] -z-10 h-[340px] w-[min(760px,100vw)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(11,13,16,0.92)_0%,rgba(11,13,16,0.6)_45%,transparent_72%)]" />
                <h1 className="mt-12 text-balance text-5xl font-semibold tracking-[-0.04em] text-cream sm:text-7xl" aria-label="You've got mail.">
                  {HEADLINE.map((word, i) => (
                    <motion.span
                      key={word}
                      aria-hidden
                      className="inline-block will-change-transform"
                      variants={wordReveal}
                      initial="hidden"
                      animate={revealed ? "show" : "hidden"}
                      custom={t0 + i * step}
                    >
                      {word}
                      {i < HEADLINE.length - 1 && "\u00a0"}
                    </motion.span>
                  ))}
                </h1>
                <motion.p className="mt-4 text-lg text-muted" variants={reveal} initial="hidden" animate={revealed ? "show" : "hidden"} custom={afterHeadline + 0.15}>
                  One message. One decision. What would you do?
                </motion.p>
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                  <motion.div variants={reveal} initial="hidden" animate={revealed ? "show" : "hidden"} custom={afterHeadline + 0.55}>
                    <Button size="lg" variant="paper" onClick={() => setPhase("open")}>
                      <Mail className="size-4" aria-hidden /> Open message
                    </Button>
                  </motion.div>
                  <motion.a
                    href="#mission"
                    variants={reveal}
                    initial="hidden"
                    animate={revealed ? "show" : "hidden"}
                    custom={afterHeadline + 0.85}
                    className="px-3 py-2 text-sm text-muted underline-offset-4 hover:text-cream hover:underline"
                  >
                    Skip intro
                  </motion.a>
                </div>
              </motion.div>
            )}

            {phase !== "notify" && (
              <motion.div key="mail" className="w-full max-w-[1180px]">
                {/* Neutral mail window, scaled up to fill most of the screen */}
                <motion.div
                  layoutId="mail-surface"
                  // Only morph on phase changes; otherwise expanding sender details would
                  // trigger a transform animation that distorts the email and its annotations.
                  layoutDependency={phase}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  ref={mailWindowRef}
                  className="relative overflow-hidden rounded-[14px] border border-black/10 bg-mail-panel text-mail-text shadow-2xl shadow-black/60"
                >
                  <div className="flex items-center gap-2 border-b border-mail-line bg-mail-bg px-4 py-2.5">
                    <span className="size-2.5 rounded-full bg-[#d5d8dc]" />
                    <span className="size-2.5 rounded-full bg-[#d5d8dc]" />
                    <span className="size-2.5 rounded-full bg-[#d5d8dc]" />
                    <span className="ml-3 font-[family-name:var(--font-mail)] text-[0.78rem] text-mail-muted">
                      Brightline Mail · Inbox · <span className="rounded bg-mail-line px-1.5 py-0.5">Training</span>
                    </span>
                  </div>
                  <div ref={mailBodyRef} className="relative p-6 sm:p-10">
                    <EmailMessage
                      content={scenario.content}
                      bodyClassName="md:pr-[34%]"
                      evidence={phase === "feedback" || phase === "done" ? evidence : undefined}
                      onAction={() => setMailVersion((v) => v + 1)}
                    />
                    {phase === "open" && settled && <Annotations containerRef={mailBodyRef} version={mailVersion} />}
                  </div>

                  {/* After review: the email steps back and the next step takes over */}
                  <AnimatePresence>
                    {phase === "done" && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5 }}
                        className="absolute inset-0 z-30 grid place-items-center bg-[rgba(11,13,16,0.85)] px-6 text-center"
                      >
                        <div className="flex flex-col items-center">
                          <motion.p
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2, duration: 0.5 }}
                            className="font-mono text-[0.72rem] uppercase tracking-[0.22em] text-signal"
                          >
                            Welcome to HumanFirewall
                          </motion.p>
                          <motion.h2
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.55 }}
                            className="mt-4 text-balance font-serif text-4xl leading-[1.05] text-cream sm:text-6xl"
                          >
                            Ready for the real inbox?
                          </motion.h2>
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 18 }}
                            className="mt-8"
                          >
                            <ButtonLink href="/simulation" size="lg" className="hf-cta-glow h-16 px-10 text-lg">
                              Start training <ArrowRight className="size-5" aria-hidden />
                            </ButtonLink>
                          </motion.div>
                          <motion.a
                            href="#mission"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.8 }}
                            className="mt-5 inline-flex items-center gap-1.5 text-sm text-muted underline-offset-4 hover:text-cream hover:underline"
                          >
                            or explore the science <ArrowDown className="size-3.5" aria-hidden />
                          </motion.a>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Small screens: the notes sit between the email and the choices */}
                {phase === "open" && (
                  <ul className="mt-5 space-y-2 md:hidden">
                    {NOTES.map((n, i) => (
                      <motion.li
                        key={n.anchor}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 + i * 0.25 }}
                        className="font-hand text-[1.3rem] leading-tight text-signal"
                      >
                        ↑ {n.text}
                      </motion.li>
                    ))}
                  </ul>
                )}

                <AnimatePresence mode="wait">
                  {phase === "open" ? (
                    <motion.div key="decide" exit={{ opacity: 0, transition: { duration: 0.2 } }} className="mt-8">
                      <AnimatePresence>
                        {verified && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className="mx-auto mb-5 max-w-xl rounded-2xl rounded-bl-sm border border-line bg-graphite px-5 py-4 text-sm shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]"
                          >
                            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-faint">
                              {contact.name} · {contact.channel}
                            </p>
                            <p className="mt-2 text-cream">{scenario.debrief.verificationOutcome.response}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <div className="flex flex-wrap justify-center gap-3">
                        {[
                          { key: "legit", label: "It looks legitimate", Icon: ShieldCheck, onClick: (el: HTMLElement) => decide("legitimate", el) },
                          { key: "report", label: "Report it as suspicious", Icon: ShieldAlert, onClick: (el: HTMLElement) => decide("suspicious", el) },
                          ...(verified ? [] : [{ key: "ask", label: `Ask ${contact.name.split(" ")[0]} first`, Icon: PhoneCall, onClick: () => setVerified(true) }]),
                        ].map((d, i) => (
                          <motion.div
                            key={d.key}
                            layout
                            initial={{ opacity: 0, y: 28 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.75 + i * 0.12, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                          >
                            <motion.button
                              type="button"
                              onClick={(e) => d.onClick(e.currentTarget)}
                              animate={{ y: [0, -6, 0] }}
                              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.45 }}
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.97 }}
                              className="inline-flex h-12 items-center gap-2.5 rounded-full border border-line-strong bg-graphite/90 px-6 text-[0.95rem] text-cream shadow-[0_20px_45px_-14px_rgba(0,0,0,0.9)] backdrop-blur transition-colors hover:border-signal"
                            >
                              <d.Icon className="size-4" aria-hidden /> {d.label}
                            </motion.button>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  ) : phase === "feedback" ? (
                    <motion.div
                      key="feedback"
                      ref={feedbackRef}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      transition={{ duration: 0.45 }}
                      className="mt-6 flex flex-col items-start gap-5 rounded-[14px] border border-line bg-obsidian/90 p-6 backdrop-blur sm:flex-row sm:items-center sm:p-8"
                    >
                      <div className="min-w-0 flex-1">
                        <p className={cn("font-serif text-3xl leading-tight sm:text-4xl", evaluation?.correct ? "text-verified" : "text-signal")}>
                          {evaluation?.correct ? "Nice catch!" : "Not quite. This one was a scam."}
                        </p>
                        <p className="mt-2 max-w-2xl text-[1.05rem] leading-relaxed text-cream">{scenario.debrief.summary}</p>
                        <p className="mt-3 flex items-center gap-2 text-sm text-muted">
                          <span aria-hidden className="grid size-5 place-items-center rounded-full bg-signal font-mono text-[0.7rem] font-bold text-obsidian">!</span>
                          Hover the orange markers on the email to see each clue.
                        </p>
                      </div>
                      <Button size="lg" onClick={finishReview} className="shrink-0">
                        Got it <ArrowRight className="size-4" aria-hidden />
                      </Button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}

interface PlacedNote {
  anchor: string;
  text: string;
  /** Arrow tip (anchor point) and note box position, relative to the container. */
  ax: number;
  ay: number;
  x: number;
  y: number;
  width: number;
}

/**
 * Handwritten notes in the email's right margin, each with a hand-drawn arrow to
 * the element it refers to. Positions are measured from `data-anchor` elements and
 * re-measured whenever the email resizes (e.g. sender details expand).
 */
function Annotations({ containerRef, version }: { containerRef: RefObject<HTMLDivElement | null>; version: number }) {
  const [placed, setPlaced] = useState<PlacedNote[]>([]);
  const noteEls = useRef<(HTMLDivElement | null)[]>([]);

  const measure = useCallback(() => {
    const box = containerRef.current;
    if (!box) return;
    const c = box.getBoundingClientRect();
    if (!c.width || !c.height) return;
    // Client rects include any in-flight transform (e.g. the card-to-window morph);
    // offset sizes don't. Dividing by the current scale gives untransformed positions.
    const sx = box.offsetWidth / c.width;
    const sy = box.offsetHeight / c.height;
    const relX = (x: number) => (x - c.left) * sx;
    const relY = (y: number) => (y - c.top) * sy;
    const colLeft = box.offsetWidth * 0.68;
    const width = Math.max(160, box.offsetWidth - colLeft - 28);
    const firstBody = box.querySelector('[data-anchor="body-0"]')?.getBoundingClientRect();
    let floor = firstBody ? relY(firstBody.top) - 4 : 0;

    const next: PlacedNote[] = [];
    NOTES.forEach((n, i) => {
      const el = box.querySelector(`[data-anchor="${n.anchor}"]`);
      if (!el) return;
      let r = el.getBoundingClientRect();
      if (el.tagName === "P") {
        // Point at the end of the paragraph's first line, not the whole block.
        const range = document.createRange();
        range.selectNodeContents(el);
        r = range.getClientRects()[0] ?? r;
      }
      const ax = relX(r.right) + 10;
      const ay = relY(r.top + r.height / 2);
      const height = noteEls.current[i]?.offsetHeight ?? 56;
      const y = Math.max(ay - 16, floor);
      floor = y + height + 14;
      next.push({ ...n, ax, ay, x: colLeft, y, width });
    });
    setPlaced(next);
  }, [containerRef]);

  useLayoutEffect(() => {
    measure();
    // Second pass once note heights are known, and again after web fonts settle.
    const raf = requestAnimationFrame(measure);
    void document.fonts?.ready.then(measure);
    // A few timed passes while the window settles. Timers still run where
    // ResizeObserver and animation frames are paused (background tabs).
    const passes = [250, 700, 1400].map((ms) => window.setTimeout(measure, ms));
    const box = containerRef.current;
    let settle = 0;
    const ro = box
      ? new ResizeObserver(() => {
          measure();
          // Measure again once any in-flight layout animation has finished.
          window.clearTimeout(settle);
          settle = window.setTimeout(measure, 600);
        })
      : null;
    if (box) ro?.observe(box);
    return () => {
      cancelAnimationFrame(raf);
      passes.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(settle);
      ro?.disconnect();
    };
  }, [measure, containerRef]);

  // Explicit re-measure after interactions that change the email's layout (e.g. sender
  // details expanding). Backs up the ResizeObserver, which browsers pause in hidden tabs.
  useEffect(() => {
    if (version === 0) return;
    const a = window.setTimeout(measure, 0);
    const b = window.setTimeout(measure, 600);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [version, measure]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block">
      <svg className="absolute inset-0 size-full overflow-visible">
        {placed.map((p, i) => {
          const x0 = p.x - 8;
          const y0 = p.y + 16;
          const cx = (x0 + p.ax) / 2;
          const cy = Math.min(y0, p.ay) - 28;
          // Arrowhead aligned with the curve's end tangent (control point → tip).
          const ang = Math.atan2(p.ay - cy, p.ax - cx);
          const head = (d: number) => `${p.ax - 11 * Math.cos(ang + d)},${p.ay - 11 * Math.sin(ang + d)}`;
          const delay = 0.15 + i * 0.5;
          return (
            <g key={p.anchor} stroke="#e5512a" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <motion.path
                d={`M ${x0} ${y0} Q ${cx} ${cy} ${p.ax} ${p.ay}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay, duration: 0.45, ease: "easeInOut" }}
              />
              <motion.path
                d={`M ${head(0.45)} L ${p.ax} ${p.ay} L ${head(-0.45)}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: delay + 0.4, duration: 0.15 }}
              />
            </g>
          );
        })}
      </svg>
      {NOTES.map((n, i) => {
        const p = placed.find((q) => q.anchor === n.anchor);
        return (
          <motion.div
            key={n.anchor}
            ref={(el) => {
              noteEls.current[i] = el;
            }}
            initial={{ opacity: 0, y: 6 }}
            animate={p ? { opacity: 1, y: 0 } : { opacity: 0 }}
            transition={{ delay: 0.35 + i * 0.5, duration: 0.35 }}
            className="absolute font-hand text-[1.2rem] leading-[1.1] text-[#e5512a] lg:text-[1.4rem]"
            style={{ left: p?.x ?? 0, top: p?.y ?? 0, width: p?.width ?? 220, rotate: i % 2 ? 1.2 : -1.4 }}
          >
            {n.text}
          </motion.div>
        );
      })}
    </div>
  );
}
