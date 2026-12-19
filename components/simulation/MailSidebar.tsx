"use client";

import Link from "next/link";
import { Archive, Flag, Inbox, LogOut, Mails } from "lucide-react";
import type { Folder } from "@/lib/simulation/session";
import { cn } from "@/components/ui/cn";

export type FolderView = Folder | "all";

export const FOLDERS: { id: FolderView; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "all", label: "All messages", icon: Mails },
  { id: "reported", label: "Reported", icon: Flag },
  { id: "archived", label: "Archived", icon: Archive },
];

export function MailSidebar({
  folder,
  onFolder,
  counts,
  done,
  total,
}: {
  folder: FolderView;
  onFolder: (f: FolderView) => void;
  counts: Record<FolderView, number>;
  done: number;
  total: number;
}) {
  return (
    <nav aria-label="Mail folders" className="flex h-full flex-col gap-1 p-3">
      {FOLDERS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => onFolder(f.id)}
          aria-current={folder === f.id ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-md px-3 py-2 text-left text-[0.88rem]",
            folder === f.id ? "bg-mail-selected font-semibold text-mail-accent" : "text-mail-text hover:bg-mail-hover",
          )}
        >
          <f.icon className="size-4" aria-hidden />
          <span className="flex-1">{f.label}</span>
          {counts[f.id] > 0 && <span className="text-[0.75rem] tabular-nums text-mail-muted">{counts[f.id]}</span>}
        </button>
      ))}

      <div className="mt-6 rounded-md border border-mail-line bg-mail-panel p-3">
        <p className="text-[0.72rem] font-medium uppercase tracking-wide text-mail-muted">Training progress</p>
        <p className="mt-1 text-[0.9rem] font-semibold tabular-nums">
          {done} of {total} decided
        </p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-mail-line" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="Session progress">
          <div className="h-full rounded-full bg-mail-accent transition-[width] duration-500" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
        </div>
      </div>

      <Link href="/dashboard" className="mt-auto flex items-center gap-3 rounded-md px-3 py-2 text-[0.85rem] text-mail-muted hover:bg-mail-hover hover:text-mail-text">
        <LogOut className="size-4" aria-hidden /> Exit training
      </Link>
    </nav>
  );
}
