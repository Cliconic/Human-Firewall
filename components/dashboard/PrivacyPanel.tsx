"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Button } from "@/components/ui/Button";
import { resetAllProgress } from "@/lib/storage/hooks";

export function PrivacyPanel() {
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <section id="privacy" aria-labelledby="privacy-title" className="scroll-mt-20 rounded-[14px] border border-line p-6">
      <h2 id="privacy-title" className="text-lg font-semibold text-cream">Your data stays here</h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
        Your training results, skill profile, completed lessons and display preferences are saved in this browser&apos;s local storage. Nothing is sent to a server — there are no accounts, analytics or tracking. Clearing your browser data, or the button below, erases it.
      </p>
      <div className="mt-4 flex items-center gap-3">
        <Button variant="secondary" size="sm" onClick={() => setConfirming(true)}>
          <Trash2 className="size-4" aria-hidden /> Reset all progress
        </Button>
        {done && <span role="status" className="text-sm text-verified">Progress erased.</span>}
      </div>
      <ConfirmDialog
        open={confirming}
        title="Erase all training progress?"
        confirmLabel="Erase everything"
        destructive
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          resetAllProgress();
          setConfirming(false);
          setDone(true);
        }}
      >
        This permanently deletes your training history, skill profile, completed lessons, any session in progress and display preferences from this browser. It can&apos;t be undone.
      </ConfirmDialog>
    </section>
  );
}
