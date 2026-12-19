"use client";

import { ChevronDown, ExternalLink, FileText, Info, Paperclip, X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";
import type { EmailContent, EvidenceLocation } from "@/lib/types";
import { cn } from "@/components/ui/cn";
import { addressDomain, avatarColor, formatMailDateLong, formatMailTime, initials } from "./format";

/**
 * A realistic, neutral rendering of one email. Deliberately free of brand
 * styling and of any hint about whether the message is genuine.
 *
 * All links and attachments are inert: they reveal metadata, never navigate.
 * After a decision, `evidence` adds hoverable markers that explain each clue in place.
 *
 * Elements carry `data-anchor` attributes ("sender-details", "body-N", "link-N")
 * so overlays such as the landing-page annotations can point at them.
 */
export function EmailMessage({
  content,
  onAction,
  compact = false,
  bodyClassName,
  evidence,
  sideNotes = true,
}: {
  content: EmailContent;
  onAction?: (action: string) => void;
  compact?: boolean;
  /** Extra classes for the body and link blocks (e.g. to reserve room for annotations). */
  bodyClassName?: string;
  /** Post-decision clues per location, revealed by hovering/tapping a marker. */
  evidence?: Partial<Record<EvidenceLocation, EvidenceNote[]>>;
  /** Show the body's explanation beside it (needs free margin) rather than below it. */
  sideNotes?: boolean;
}) {
  const [senderOpen, setSenderOpen] = useState(false);
  const [hoverUrl, setHoverUrl] = useState<string | null>(null);
  const [inspect, setInspect] = useState<{ kind: "link" | "attachment"; index: number } | null>(null);

  const log = (a: string) => onAction?.(a);

  return (
    <article className="surface-mail relative font-[family-name:var(--font-mail)] text-mail-text" aria-label={`Email: ${content.subject}`}>
      <Highlight notes={evidence?.subject} placement="below">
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
          <Highlight notes={evidence?.sender} placement="below" inline>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="font-semibold">{content.senderName}</span>
              <button
                type="button"
                data-anchor="sender-details"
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

      <div className={cn(compact ? "mt-4" : "mt-6", bodyClassName)}>
      <Highlight notes={evidence?.body} placement={sideNotes ? "side" : "below"}>
        <div className={cn("leading-relaxed [&>p+p]:mt-[1.625em]", compact ? "text-[0.92rem]" : "text-[0.97rem]")}>
          {content.body.split(/\n{2,}/).map((para, i) => (
            <p key={i} data-anchor={`body-${i}`} className="whitespace-pre-line">
              {para}
            </p>
          ))}
        </div>
      </Highlight>
      </div>

      {content.links.length > 0 && (
        <div className={cn("mt-5", bodyClassName)}>
        <Highlight notes={evidence?.link} placement="above" inline>
          <div className="flex flex-wrap gap-3">
            {content.links.map((link, i) => (
              <button
                key={link.label}
                type="button"
                data-anchor={`link-${i}`}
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
        </div>
      )}

      {content.attachments.length > 0 && (
        <Highlight notes={evidence?.attachment} placement="above">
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

export interface EvidenceNote {
  cue: string;
  detail: string;
}

type Placement = "below" | "above" | "side";

const POPOVER_POSITION: Record<Placement, string> = {
  below: "left-0 top-full mt-3",
  above: "left-0 bottom-full mb-3",
  // Beside the block on wider screens (into the free margin), below it on narrow ones.
  side: "right-0 top-full mt-3 md:left-full md:right-auto md:top-0 md:mt-0 md:ml-6",
};

/**
 * Post-decision evidence outline. A pulsing marker reveals the explanation on
 * hover, keyboard focus or tap. Renders children unchanged when there are no notes.
 */
export function Highlight({
  notes,
  placement = "below",
  children,
  inline = false,
}: {
  notes?: EvidenceNote[];
  placement?: Placement;
  children: ReactNode;
  inline?: boolean;
}) {
  const [pinned, setPinned] = useState(false);
  const id = useId();
  if (notes && notes.length > 0) {
    return (
      <div
        className={cn(
          "group/spot relative rounded-md outline-2 outline-offset-4 outline-dashed outline-[#ff6333]/80 transition-[outline-color] hover:outline-[#ff6333]",
          inline ? "inline-block" : "block",
        )}
        onMouseLeave={() => setPinned(false)}
      >
        {children}
        <button
          type="button"
          aria-expanded={pinned}
          aria-describedby={id}
          aria-label={`Why this matters: ${notes.map((n) => n.cue).join(", ")}`}
          onClick={() => setPinned((v) => !v)}
          className={cn(
            "absolute z-10 grid size-7 place-items-center rounded-full bg-[#ff6333] font-mono text-[0.8rem] font-bold text-[#0b0d10] shadow-[0_4px_14px_rgba(255,99,51,0.5)] transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff6333]",
            // On short inline targets (a name, a link) sit just past the end so the text stays readable.
            inline ? "-right-10 top-1/2 -translate-y-1/2" : "-right-3.5 -top-3.5",
          )}
        >
          <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#ff6333]/60 group-hover/spot:hidden" />
          <span className="relative">!</span>
        </button>
        <div
          id={id}
          role="tooltip"
          className={cn(
            "absolute z-20 w-72 max-w-[80vw] rounded-xl bg-[#0b0d10] p-4 text-left text-[#f3f0e7] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] transition-all duration-200",
            POPOVER_POSITION[placement],
            pinned
              ? "visible translate-y-0 opacity-100"
              : "invisible translate-y-1 opacity-0 group-focus-within/spot:visible group-focus-within/spot:translate-y-0 group-focus-within/spot:opacity-100 group-hover/spot:visible group-hover/spot:translate-y-0 group-hover/spot:opacity-100",
          )}
        >
          <ul className="space-y-3">
            {notes.map((n) => (
              <li key={n.cue}>
                <p className="text-[0.92rem] font-semibold text-[#ff8a63]">{n.cue}</p>
                <p className="mt-1 text-[0.86rem] leading-snug text-[#f3f0e7]/85">{n.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
