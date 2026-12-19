"use client";

import { Paperclip } from "lucide-react";
import type { AuthoredEmailScenario } from "@/lib/types";
import type { MessageState } from "@/lib/simulation/session";
import { toVisibleScenario } from "@/data/scenarios";
import { cn } from "@/components/ui/cn";
import { formatMailTime } from "./format";

/**
 * Message list. Renders ONLY visible content (via toVisibleScenario) so no answer
 * indicators can leak into the list. Decided messages show a neutral "Decided" tag.
 */
export function MessageList({
  items,
  selectedId,
  onSelect,
  emptyLabel,
}: {
  items: { scenario: AuthoredEmailScenario; state: MessageState }[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return <p className="p-6 text-center text-[0.85rem] text-mail-muted">{emptyLabel}</p>;
  }
  return (
    <ul aria-label="Messages" className="divide-y divide-mail-line">
      {items.map(({ scenario, state }) => {
        const v = toVisibleScenario(scenario).content;
        const selected = selectedId === scenario.id;
        const unread = !state.read;
        return (
          <li key={scenario.id}>
            <button
              type="button"
              onClick={() => onSelect(scenario.id)}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "relative block w-full px-4 py-3 text-left transition-colors",
                selected ? "bg-mail-selected" : "hover:bg-mail-hover",
              )}
            >
              {unread && <span aria-hidden className="absolute left-1.5 top-[1.15rem] size-2 rounded-full bg-mail-accent" />}
              <span className="flex items-baseline justify-between gap-2">
                <span className={cn("truncate text-[0.88rem]", unread ? "font-semibold" : "font-medium text-mail-text/90")}>
                  {unread && <span className="sr-only">Unread: </span>}
                  {v.senderName}
                </span>
                <time dateTime={v.sentAt} className="shrink-0 text-[0.72rem] text-mail-muted">
                  {formatMailTime(v.sentAt)}
                </time>
              </span>
              <span className={cn("mt-0.5 block truncate text-[0.84rem]", unread ? "font-semibold" : "text-mail-text/85")}>{v.subject}</span>
              <span className="mt-0.5 flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-[0.78rem] text-mail-muted">{v.body.replace(/\s+/g, " ").slice(0, 90)}</span>
                {v.attachments.length > 0 && <Paperclip className="size-3.5 shrink-0 text-mail-muted" aria-label="Has attachment" />}
                {state.result && <span className="shrink-0 rounded bg-mail-line px-1.5 py-0.5 text-[0.65rem] font-medium text-mail-muted">Decided</span>}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
