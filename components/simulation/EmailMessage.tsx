"use client";

import { ChevronDown, ExternalLink, FileText, Info, Paperclip, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { EmailContent, EvidenceLocation } from "@/lib/types";
import { cn } from "@/components/ui/cn";
import { addressDomain, avatarColor, formatMailDateLong, formatMailTime, initials } from "./format";

/**
 * A realistic, neutral rendering of one email. Deliberately free of brand
 * styling and of any hint about whether the message is genuine.
 *
 * All links and attachments are inert: they reveal metadata, never navigate.
 * After a decision, `highlights` outlines the evidence locations with numbered markers.
 */
export function EmailMessage({
  content,
  onAction,
  highlights,
  stamp,
  rewardNotice,
  compact = false,
}: {
  content: EmailContent;
  onAction?: (action: string) => void;
  highlights?: Partial<Record<EvidenceLocation, number[]>>;
  stamp?: "approved" | "denied";
  rewardNotice?: { xpDelta: number; falseAlarm: boolean };
  compact?: boolean;
}) {
  const [senderOpen, setSenderOpen] = useState(false);
  const [hoverUrl, setHoverUrl] = useState<string | null>(null);
  const [inspect, setInspect] = useState<{ kind: "link" | "attachment"; index: number } | null>(null);

  const log = (a: string) => onAction?.(a);

  return (
    <article className={cn("surface-mail relative font-[family-name:var(--font-mail)] text-mail-text", stamp && "email-stamp-impact")} aria-label={`Email: ${content.subject}`}>
      {stamp && (
        <span
          key={stamp}
          aria-hidden="true"
          className={cn("email-result-stamp", stamp === "approved" ? "email-result-stamp-approved" : "email-result-stamp-denied")}
        >
          {stamp === "approved" ? "APPROVED" : "DENIED"}
        </span>
      )}
      {rewardNotice && (rewardNotice.xpDelta !== 0 || rewardNotice.falseAlarm) && (
        <span key={`${rewardNotice.xpDelta}-${rewardNotice.falseAlarm}`} role="status" className={`email-reward-pop${rewardNotice.falseAlarm ? " email-reward-false-alarm" : ""}`}>
          {rewardNotice.falseAlarm ? "FALSE ALARM · " : ""}
          {rewardNotice.xpDelta > 0 ? `+${rewardNotice.xpDelta} XP` : rewardNotice.xpDelta < 0 ? `${rewardNotice.xpDelta} XP` : ""}
        </span>
      )}
      <Highlight marks={highlights?.subject}>
        <h2 className={cn("font-semibold leading-snug tracking-[-0.01em]", compact ? "text-lg" : "text-[1.35rem]")}>{content.subject}</h2>
      </Highlight>

      <div className="mt-4 flex items-start gap-3">
        <div
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
          style={{ background: avatarColor(content.senderName) }}
        >
          {initials(content.senderName)}
        </div>
        <div className="min-w-0 flex-1">
          <Highlight marks={highlights?.sender} inline>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold">{content.senderName}</span>
              <button
                type="button"
                aria-expanded={senderOpen}
                onClick={() => {
                  setSenderOpen((o) => !o);
                  if (!senderOpen) log("expand-sender");
                }}
                className="inline-flex items-center gap-0.5 rounded text-[0.8rem] text-mail-muted hover:text-mail-text"
              >
                {senderOpen ? "hide details" : "details"}
                <ChevronDown aria-hidden className={cn("size-3.5 transition-transform", senderOpen && "rotate-180")} />
              </button>
            </div>
          </Highlight>
          <p className="text-[0.82rem] text-mail-muted">to {content.recipientName}</p>
          {senderOpen && (
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-md border border-mail-line bg-mail-bg p-3 text-[0.8rem]">
              <dt className="text-mail-muted">from:</dt>
              <dd className="break-all">
                <span className="font-medium">{content.senderName}</span>{" "}
                <span className="text-mail-text">&lt;{content.senderAddress}&gt;</span>
              </dd>
              <dt className="text-mail-muted">domain:</dt>
              <dd className="break-all">{addressDomain(content.senderAddress)}</dd>
              <dt className="text-mail-muted">to:</dt>
              <dd>{content.recipientName}</dd>
              <dt className="text-mail-muted">date:</dt>
              <dd>{formatMailDateLong(content.sentAt)}</dd>
            </dl>
          )}
        </div>
        <time dateTime={content.sentAt} className="shrink-0 text-[0.8rem] text-mail-muted">
          {formatMailTime(content.sentAt)}
        </time>
      </div>

      <Highlight marks={highlights?.body}>
        <div className={cn("whitespace-pre-line leading-relaxed", compact ? "mt-4 text-[0.92rem]" : "mt-6 text-[0.97rem]")}>{content.body}</div>
      </Highlight>

      {content.links.length > 0 && (
        <Highlight marks={highlights?.link}>
          <div className="mt-5 flex flex-wrap gap-3">
            {content.links.map((link, i) => (
              <button
                key={link.label}
                type="button"
                onMouseEnter={() => {
                  setHoverUrl(link.displayDestination);
                  log(`hover-link:${i}`);
                }}
                onMouseLeave={() => setHoverUrl(null)}
                onFocus={() => setHoverUrl(link.displayDestination)}
                onBlur={() => setHoverUrl(null)}
                onClick={() => {
                  setInspect({ kind: "link", index: i });
                  log(`inspect-link:${i}`);
                }}
                className="text-left text-[0.95rem] font-medium text-mail-accent underline decoration-1 underline-offset-[3px] hover:decoration-2"
              >
                {link.label}
              </button>
            ))}
          </div>
        </Highlight>
      )}

      {content.attachments.length > 0 && (
        <Highlight marks={highlights?.attachment}>
          <div className="mt-6 border-t border-mail-line pt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[0.8rem] text-mail-muted">
              <Paperclip className="size-3.5" aria-hidden /> {content.attachments.length} attachment
              {content.attachments.length > 1 ? "s" : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {content.attachments.map((a, i) => (
                <button
                  key={a.name}
                  type="button"
                  onClick={() => {
                    setInspect({ kind: "attachment", index: i });
                    log(`inspect-attachment:${i}`);
                  }}
                  className="flex items-center gap-2.5 rounded-md border border-mail-line bg-mail-panel px-3 py-2 text-left hover:bg-mail-hover"
                >
                  <FileText className="size-5 text-mail-muted" aria-hidden />
                  <span>
                    <span className="block text-[0.85rem] font-medium">{a.name}</span>
                    <span className="block text-[0.72rem] text-mail-muted">{a.fileType}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        </Highlight>
      )}

      {inspect && (
        <InspectPanel onClose={() => setInspect(null)}>
          {inspect.kind === "link" ? (
            <>
              <p className="text-[0.8rem] font-medium text-mail-muted">Link destination</p>
              <p className="mt-1 break-all font-mono text-[0.85rem] text-mail-text">
                {content.links[inspect.index]?.displayDestination}
              </p>
              <p className="mt-2 text-[0.78rem] text-mail-muted">
                <ExternalLink className="mr-1 inline size-3" aria-hidden />
                Training environment: links are inert and never open a website.
              </p>
            </>
          ) : (
            <>
              <p className="text-[0.8rem] font-medium text-mail-muted">Attachment details</p>
              <p className="mt-1 text-[0.9rem] font-medium">{content.attachments[inspect.index]?.name}</p>
              <p className="text-[0.8rem] text-mail-muted">{content.attachments[inspect.index]?.fileType}</p>
              <p className="mt-2 text-[0.78rem] text-mail-muted">
                <Info className="mr-1 inline size-3" aria-hidden />
                Preview unavailable. Training attachments are not real files.
              </p>
            </>
          )}
        </InspectPanel>
      )}

      {/* Browser-style status bar shows the real destination on hover/focus */}
      <div
        aria-live="polite"
        className={cn(
          "pointer-events-none sticky bottom-0 mt-4 max-w-full truncate rounded-tr-md border border-b-0 border-l-0 border-mail-line bg-mail-panel/95 px-2 py-1 font-mono text-[0.72rem] text-mail-muted transition-opacity",
          hoverUrl ? "opacity-100" : "opacity-0",
        )}
      >
        {hoverUrl ?? "\u00a0"}
      </div>
    </article>
  );
}

function InspectPanel({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  return (
    <div role="dialog" aria-label="Inspector" className="relative mt-4 rounded-md border border-mail-line bg-mail-bg p-3 pr-9 shadow-sm">
      {children}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close inspector"
        className="absolute right-2 top-2 grid size-6 place-items-center rounded text-mail-muted hover:bg-mail-hover"
      >
        <X className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}

/** Post-decision evidence outline with numbered markers. Renders children unchanged when no marks. */
function Highlight({ marks, children, inline = false }: { marks?: number[]; children: ReactNode; inline?: boolean }) {
  if (!marks || marks.length === 0) return <>{children}</>;
  return (
    <div className={cn("relative rounded-md outline-2 outline-offset-4 outline-[#ff6333] outline-dashed", inline ? "inline-block" : "block")}>
      {children}
      <span className="absolute -right-3 -top-3 flex gap-1">
        {marks.map((m) => (
          <span key={m} className="grid size-5 place-items-center rounded-full bg-[#ff6333] font-mono text-[0.65rem] font-semibold text-[#0b0d10]">
            {m}
          </span>
        ))}
      </span>
    </div>
  );
}
