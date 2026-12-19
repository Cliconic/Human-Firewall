"use client";

import { Type } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { usePreferences } from "@/lib/storage/hooks";
import { cn } from "./cn";

function Switch({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 py-2">
      <span>
        <span className="block text-sm text-cream">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
      <input type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span
        aria-hidden
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full border border-line-strong transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-signal",
          checked ? "bg-signal" : "bg-white/10",
        )}
      >
        <span className={cn("absolute top-0.5 size-3.5 rounded-full bg-paper transition-transform", checked ? "translate-x-4" : "translate-x-0.5")} />
      </span>
    </label>
  );
}

export function PreferencesMenu({ className }: { className?: string }) {
  const { preferences, setPreferences } = usePreferences();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);
  return (
    <div ref={ref} className={cn("relative", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Display and sound preferences"
        onClick={() => setOpen((o) => !o)}
        className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-line-strong hover:text-cream"
      >
        <Type className="size-4" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-[var(--radius-lg)] border border-line-strong bg-graphite p-4 shadow-2xl shadow-black/50">
          <p className="mb-1 font-mono text-[0.65rem] uppercase tracking-[0.14em] text-faint">Display and sound</p>
          <Switch
            checked={preferences.largeText}
            onChange={(v) => setPreferences({ largeText: v })}
            label="Larger text"
            hint="Increases text size across the site."
          />
          <Switch
            checked={preferences.reducedMotion}
            onChange={(v) => setPreferences({ reducedMotion: v })}
            label="Reduce motion"
            hint="Stops background animation and transitions."
          />
          <Switch
            checked={preferences.soundEffects !== false}
            onChange={(v) => setPreferences({ soundEffects: v })}
            label="Sound effects"
            hint="Plays a chime when a message arrives or you answer."
          />
          <p className="mt-2 text-xs text-faint">Saved in this browser only.</p>
        </div>
      )}
    </div>
  );
}
