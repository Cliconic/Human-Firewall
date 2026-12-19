"use client";

import { BookUser, MessageSquareReply, X } from "lucide-react";
import { useState } from "react";
import { trustedContacts, getContact } from "@/data/scenarios";
import { cn } from "@/components/ui/cn";

/**
 * Simulated trusted-contact directory. Only the contact relevant to the scenario
 * can confirm or refute it; others say they don't know — teaching that the
 * right channel matters.
 */
export function ContactDirectory({
  relevantContactId,
  relevantResponse,
  contactsTried,
  onContact,
  onClose,
}: {
  relevantContactId: string;
  relevantResponse: string;
  contactsTried: string[];
  onContact: (id: string) => void;
  onClose: () => void;
}) {
  const [active, setActive] = useState<string | null>(contactsTried[contactsTried.length - 1] ?? null);
  const activeContact = active ? getContact(active) : undefined;

  return (
    <div role="region" aria-label="Trusted contact directory" className="@container rounded-lg border border-mail-line bg-mail-panel shadow-sm">
      <div className="flex items-center justify-between border-b border-mail-line px-4 py-3">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <BookUser className="size-4 text-mail-muted" aria-hidden /> Trusted contacts
        </p>
        <button type="button" onClick={onClose} aria-label="Close directory" className="grid size-7 place-items-center rounded text-mail-muted hover:bg-mail-hover">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <p className="px-4 pt-3 text-[0.8rem] text-mail-muted">
        Channels you already had before this message arrived. Choose who could confirm it — nothing is actually sent.
      </p>
      <div className="grid gap-0 @lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <ul className="max-h-60 overflow-y-auto p-2 @lg:max-h-72">
          {trustedContacts.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  setActive(c.id);
                  onContact(c.id);
                }}
                aria-pressed={active === c.id}
                className={cn("w-full rounded-md px-3 py-2 text-left hover:bg-mail-hover", active === c.id && "bg-mail-selected")}
              >
                <span className="block text-[0.85rem] font-medium">{c.name}</span>
                <span className="block text-[0.72rem] text-mail-muted">
                  {c.role} · {c.organization}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="border-t border-mail-line p-4 @lg:border-l @lg:border-t-0" aria-live="polite">
          {activeContact ? (
            <>
              <p className="text-[0.72rem] uppercase tracking-wide text-mail-muted">via {activeContact.channel}</p>
              <p className="mt-1 text-[0.85rem] font-medium">{activeContact.name}</p>
              <div className="mt-3 flex gap-2 rounded-lg bg-mail-bg p-3 text-[0.88rem] leading-relaxed">
                <MessageSquareReply className="mt-0.5 size-4 shrink-0 text-mail-muted" aria-hidden />
                <p>
                  {active === relevantContactId
                    ? relevantResponse
                    : `${activeContact.name.split(" (")[0]} doesn't know anything about this message. Someone more directly connected to it would be able to confirm.`}
                </p>
              </div>
            </>
          ) : (
            <p className="text-[0.85rem] text-mail-muted">Select a contact to check with them.</p>
          )}
        </div>
      </div>
    </div>
  );
}
