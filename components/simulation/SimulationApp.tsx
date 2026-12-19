"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AuthoredEmailScenario } from "@/lib/types";
import { allScenarios, getScenario } from "@/data/scenarios";
import { ALGORITHM_CONFIG } from "@/lib/learning/config";
import { updateLearningProfile } from "@/lib/learning/profile";
import { awardDecision, getClearanceRank, INITIAL_GAMIFICATION_PROGRESS, SPECIALTY_BADGES, streakMultiplier } from "@/lib/gamification";
import {
  createSession,
  selectSessionScenarios,
  sessionProgress,
  sessionReducer,
  type SessionAction,
  type SessionState,
} from "@/lib/simulation/session";
import { readSession, writeSession } from "@/lib/storage/storage";
import { useGamificationProgress, useLearningProfile } from "@/lib/storage/hooks";
import { LogoMark } from "@/components/ui/Logo";
import { cn } from "@/components/ui/cn";
import { MailSidebar, FOLDERS, type FolderView } from "./MailSidebar";
import { MessageList } from "./MessageList";
import { MessageViewer } from "./MessageViewer";
import { SessionSummary } from "./SessionSummary";
import { StartScreen } from "./StartScreen";
import type { DecisionSubmission } from "./DecisionPanel";
import { PERSONA } from "./constants";

/**
 * Simulation Lab container: owns session state, persists it, and hands each
 * completed decision to the learning engine. Presentation lives in child components;
 * all scoring/learning logic lives in lib/.
 */
export function SimulationApp() {
  const params = useSearchParams();
  const practiceId = params.get("practice");
  const { profile, update } = useLearningProfile();
  const { progress: rewards, update: updateRewards } = useGamificationProgress();
  const rewardProgressRef = useRef(rewards);
  if (rewards) rewardProgressRef.current = rewards;
  const [session, setSession] = useState<SessionState | null>(null);
  const [difficulty, setDifficulty] = useState<"standard" | "impossible">("standard");
  const [timerNow, setTimerNow] = useState(Date.now());
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [folder, setFolder] = useState<FolderView>("inbox");
  const [mobileView, setMobileView] = useState<"list" | "message">("list");
  const [showSummary, setShowSummary] = useState(false);
  const [rewardNotice, setRewardNotice] = useState<{ scenarioId: string; id: number; xpDelta: number; falseAlarm: boolean } | null>(null);
  const [rankToast, setRankToast] = useState<string | null>(null);
  const [streakPulseKey, setStreakPulseKey] = useState(0);
  const rewardedResults = useRef(new Set<string>());
  const viewerRef = useRef<HTMLElement>(null);

  // Restore an in-progress session after mount (localStorage is client-only).
  useEffect(() => {
    const stored = readSession();
    const valid = stored && stored.scenarioIds.every((id) => getScenario(id));
    if (valid && !stored.completedAt && !practiceId) {
      setSession(stored);
      setSelectedId(stored.scenarioIds.find((id) => !stored.messages[id]?.result) ?? stored.scenarioIds[0] ?? null);
    }
    setLoaded(true);
  }, [practiceId]);

  useEffect(() => {
    if (loaded) writeSession(session);
  }, [session, loaded]);

  const scenarios = useMemo<AuthoredEmailScenario[]>(
    () => (session ? session.scenarioIds.map((id) => getScenario(id)).filter((s): s is AuthoredEmailScenario => Boolean(s)) : []),
    [session],
  );

  const startSession = useCallback(() => {
    if (!profile) return;
    const length = ALGORITHM_CONFIG.learning.sessionLength;
    const practice = practiceId ? getScenario(practiceId) : undefined;
    const pool = practice ? allScenarios.filter((s) => s.id !== practice.id) : allScenarios;
    let picked = selectSessionScenarios(pool, profile, practice ? length - 1 : length, Date.now());
    if (practice) picked = [practice, ...picked];
    const next = createSession(picked.map((s) => s.id), new Date(), difficulty);
    setSession(next);
    setSelectedId(next.scenarioIds[0] ?? null);
    setFolder("inbox");
    setShowSummary(false);
    setMobileView("list");
    if (practiceId) window.history.replaceState(null, "", "/simulation");
  }, [profile, practiceId, difficulty]);

  const dispatch = useCallback((action: SessionAction) => {
    setSession((s) => (s ? sessionReducer(s, action) : s));
  }, []);

  // Opening a message (including the auto-selected first one) starts its response timer.
  const sessionId = session?.sessionId;
  useEffect(() => {
    if (selectedId && sessionId) dispatch({ type: "open", scenarioId: selectedId, at: Date.now() });
    viewerRef.current?.scrollTo({ top: 0 });
  }, [selectedId, sessionId, dispatch]);

  useEffect(() => {
    if (!session || session.difficulty !== "impossible") return;
    const timer = window.setInterval(() => setTimerNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (!session || session.difficulty !== "impossible" || !selectedId) return;
    const openedAt = session.messages[selectedId]?.openedAt;
    const scenario = getScenario(selectedId);
    if (openedAt && scenario && !session.messages[selectedId]?.result && timerNow - openedAt >= 15_000) {
      const decision = scenario.isFraudulent ? "legitimate" : "suspicious";
      const next = sessionReducer(session, {
        type: "decide", scenarioId: selectedId, scenario, decision, confidence: 0.5, reasonTags: [],
        verificationContactId: scenario.debrief.verificationOutcome.contactId, scenarioVersion: scenario.version,
        at: timerNow, completedAt: new Date(timerNow).toISOString(),
      });
      setSession(next);
      const result = next.messages[selectedId]?.result;
      if (result) {
        const rewardKey = `${session.sessionId}:${selectedId}`;
        if (!rewardedResults.current.has(rewardKey)) {
          rewardedResults.current.add(rewardKey);
          const outcome = awardDecision(rewardProgressRef.current ?? INITIAL_GAMIFICATION_PROGRESS, scenario.isFraudulent, decision, false, "impossible");
          rewardProgressRef.current = outcome.progress;
          updateRewards(() => outcome.progress);
          setRewardNotice({ scenarioId: selectedId, id: timerNow, xpDelta: outcome.xpDelta, falseAlarm: outcome.falseAlarm });
        }
      }
    }
  }, [session, selectedId, timerNow, updateRewards]);

  if (!loaded || !profile || !rewards) {
    return <div className="grid min-h-[100svh] place-items-center bg-obsidian text-sm text-muted">Loading training environment…</div>;
  }

  if (!session) {
    return <StartScreen onStart={startSession} sessionLength={ALGORITHM_CONFIG.learning.sessionLength} returning={profile.totalScenarios > 0} difficulty={difficulty} onDifficulty={setDifficulty} />;
  }

  const { done, total } = sessionProgress(session);
  const allDone = done === total && total > 0;

  if (showSummary && allDone) {
    return (
      <SessionSummary
        session={session}
        scenarios={scenarios}
        profile={profile}
        onNewSession={startSession}
        onReview={(id) => {
          setShowSummary(false);
          setSelectedId(id);
          setFolder("all");
          setMobileView("message");
        }}
      />
    );
  }

  const items = scenarios
    .map((scenario) => ({ scenario, state: session.messages[scenario.id]! }))
    .filter(({ state }) => (folder === "all" ? true : state.folder === folder));
  const counts: Record<FolderView, number> = {
    inbox: scenarios.filter((s) => session.messages[s.id]?.folder === "inbox" && !session.messages[s.id]?.read).length,
    all: 0,
    reported: scenarios.filter((s) => session.messages[s.id]?.folder === "reported").length,
    archived: scenarios.filter((s) => session.messages[s.id]?.folder === "archived").length,
  };
  const clearance = getClearanceRank(rewards.totalXp);
  const rewardMultiplier = streakMultiplier(rewards.streak);

  const selected = selectedId ? scenarios.find((s) => s.id === selectedId) : undefined;
  const selectedState = selected ? session.messages[selected.id] : undefined;
  const nextUndecided = session.scenarioIds.find((id) => !session.messages[id]?.result && id !== selectedId);

  const select = (id: string) => {
    setSelectedId(id);
    setMobileView("message");
  };

  const submit = (s: DecisionSubmission) => {
    if (!selected) return;
    const action: SessionAction = {
      type: "decide",
      scenarioId: selected.id,
      scenario: selected,
      decision: s.decision,
      confidence: s.confidence,
      reasonTags: s.reasonTags,
      verificationContactId: selected.debrief.verificationOutcome.contactId,
      scenarioVersion: selected.version,
      at: Date.now(),
      completedAt: new Date().toISOString(),
    };
    const next = sessionReducer(session, action);
    const result = next.messages[selected.id]?.result;
    let finalState = next;
    if (sessionProgress(next).done === next.scenarioIds.length) {
      finalState = sessionReducer(next, { type: "complete", completedAt: new Date().toISOString() });
    }
    setSession(finalState);
    if (result) update((p) => updateLearningProfile(p, result, selected));
    if (result) {
      const rewardKey = `${session.sessionId}:${selected.id}`;
      if (!rewardedResults.current.has(rewardKey)) {
        rewardedResults.current.add(rewardKey);
        window.setTimeout(() => {
          const previousMultiplier = streakMultiplier(rewardProgressRef.current?.streak ?? 0);
          const outcome = awardDecision(rewardProgressRef.current ?? INITIAL_GAMIFICATION_PROGRESS, selected.isFraudulent, s.decision, result.correct, session.difficulty);
          const badges = new Set(outcome.progress.unlockedBadges);
          if (session.difficulty === "impossible" && next.completedAt && next.scenarioIds.length === 10) {
            if ((next.correctCount ?? 0) >= 7) badges.add("survived-the-gauntlet");
            if ((next.correctCount ?? 0) === 10) badges.add("zero-trust-god");
          }
          const finalProgress = { ...outcome.progress, unlockedBadges: [...badges] };
          rewardProgressRef.current = finalProgress;
          updateRewards(() => finalProgress);
          const noticeId = Date.now();
          setRewardNotice({ scenarioId: selected.id, id: noticeId, xpDelta: outcome.xpDelta, falseAlarm: outcome.falseAlarm });
          if (outcome.multiplier > previousMultiplier) setStreakPulseKey((key) => key + 1);
          if (outcome.rankUp) {
            setRankToast(outcome.rankUp);
            const reachedRank = outcome.rankUp;
            window.setTimeout(() => setRankToast((current) => current === reachedRank ? null : current), 2600);
          }
          window.setTimeout(() => setRewardNotice((current) => current?.id === noticeId ? null : current), 1900);
        }, 300);
      }
    }
  };

  const goNext = () => {
    if (nextUndecided) {
      setFolder("inbox");
      select(nextUndecided);
    } else {
      setShowSummary(true);
    }
  };

  return (
    <div className="surface-mail flex h-[100svh] flex-col bg-mail-bg font-[family-name:var(--font-mail)] text-mail-text">
      {/* App bar: clearly labelled as a training environment */}
      <header className="flex min-h-12 shrink-0 items-center justify-between gap-2 border-b border-mail-line bg-mail-panel px-4 py-1.5">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" aria-label="HumanFirewall home" className="opacity-80 hover:opacity-100">
            <LogoMark className="h-4" />
          </Link>
          <span className="hidden text-[0.92rem] font-semibold sm:inline">Brightline Mail</span>
          <span className="whitespace-nowrap rounded bg-[#fff1d6] px-1.5 py-0.5 text-[0.58rem] font-semibold uppercase tracking-wide text-[#7a5200] sm:px-2 sm:text-[0.68rem]"><span className="sm:hidden">Training</span><span className="hidden sm:inline">Training simulation</span></span>
          {session.difficulty === "impossible" && <span className="rounded border border-[#9b4938] bg-[#fff1ec] px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-[#8b3023]">Critical</span>}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-[0.8rem] text-mail-muted sm:gap-3">
          <span key={streakPulseKey} className={cn("rounded-full border border-mail-line bg-mail-bg px-2.5 py-1 font-semibold tabular-nums text-mail-text", streakPulseKey > 0 && "streak-multiplier-pulse")}>
            Streak: {rewards.streak} <span className="text-mail-muted">|</span> {rewardMultiplier}x
          </span>
          <span className="hidden sm:inline">{PERSONA.address}</span>
          <span aria-hidden className="grid size-7 place-items-center rounded-full bg-[#5a6e8a] text-[0.7rem] font-semibold text-white">AM</span>
        </div>
      </header>

      <div className="shrink-0 border-b border-mail-line bg-mail-panel px-4 py-2">
        <div className="flex items-center justify-between gap-3 text-[0.72rem]">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 font-semibold text-mail-text">{clearance.name}</span>
            <span className="truncate tabular-nums text-mail-muted">{rewards.totalXp.toLocaleString()} XP{clearance.next ? ` / ${clearance.next.minXp.toLocaleString()} XP` : " · max rank"}</span>
          </div>
          <span className="shrink-0 text-mail-muted">Best streak: {rewards.bestStreak}</span>
        </div>
        <div
          role="progressbar"
          aria-label={`Progress to ${clearance.next?.name ?? "maximum clearance"}`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clearance.progress * 100)}
          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-mail-line"
        >
          <div className="h-full rounded-full bg-[#3d6fc4] transition-[width] duration-500" style={{ width: `${clearance.progress * 100}%` }} />
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1.5" aria-label="Specialty badges">
          {SPECIALTY_BADGES.map((badge) => {
            const unlocked = rewards.unlockedBadges.includes(badge.id);
            return <span key={badge.id} title={badge.description} className={cn("rounded-full border px-2 py-0.5 text-[0.65rem]", unlocked ? "border-[#c89a42] bg-[#fff6dc] font-semibold text-[#785b1c]" : "border-mail-line text-mail-muted/70")}>{badge.label}</span>;
          })}
        </div>
      </div>
      {rankToast && <div role="status" className="rank-up-toast">Clearance advanced: <strong>{rankToast}</strong></div>}

      {/* Mobile folder tabs */}
      <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-mail-line bg-mail-panel px-2 py-1.5 md:hidden">
        {FOLDERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => {
              setFolder(f.id);
              setMobileView("list");
            }}
            className={cn("shrink-0 rounded-full px-3 py-1 text-[0.8rem]", folder === f.id ? "bg-mail-selected font-semibold text-mail-accent" : "text-mail-muted")}
          >
            {f.label}
          </button>
        ))}
        <span className="ml-auto shrink-0 self-center px-2 text-[0.75rem] tabular-nums text-mail-muted">
          {done}/{total}
        </span>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-mail-line md:block">
          <MailSidebar folder={folder} onFolder={setFolder} counts={counts} done={done} total={total} />
        </aside>

        <section
          aria-label="Message list"
          className={cn("min-h-0 w-full shrink-0 overflow-y-auto border-r border-mail-line bg-mail-panel lg:w-[22rem]", mobileView === "message" && "hidden lg:block", "md:w-80")}
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-mail-line bg-mail-panel/95 px-4 py-2.5 backdrop-blur">
            <h1 className="text-[0.95rem] font-semibold">{FOLDERS.find((f) => f.id === folder)?.label}</h1>
            {allDone && (
              <button type="button" onClick={() => setShowSummary(true)} className="text-[0.78rem] font-medium text-mail-accent">
                Session summary →
              </button>
            )}
          </div>
          <MessageList
            items={items}
            selectedId={selectedId}
            onSelect={select}
            emptyLabel={folder === "inbox" ? "Inbox zero. Every message has been decided." : "Nothing here yet."}
          />
        </section>

        <main ref={viewerRef} id="main" className={cn("min-h-0 flex-1 overflow-y-auto bg-mail-panel", mobileView === "list" && "hidden md:block")}>
          {selected && selectedState ? (
            <MessageViewer
              key={selected.id}
              scenario={selected}
              state={selectedState}
              rewardNotice={rewardNotice?.scenarioId === selected.id ? rewardNotice : undefined}
              onAction={(a) => dispatch({ type: "log", scenarioId: selected.id, action: a })}
              onContact={(c) => dispatch({ type: "verify", scenarioId: selected.id, contactId: c })}
              onSubmit={submit}
              onContinue={goNext}
              continueLabel={nextUndecided ? "Next message" : "See session summary"}
              onBack={() => setMobileView("list")}
            />
          ) : (
            <div className="grid h-full place-items-center p-8 text-center text-[0.9rem] text-mail-muted">Select a message to read it.</div>
          )}
        </main>
      </div>
    </div>
  );
}
