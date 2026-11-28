"use client";

import { Button } from "@/components/game/ui";
import { playAnnouncementSound } from "@/lib/client/sound";
import { ANNOUNCEMENT_MAX_LENGTH, type Announcement } from "@/lib/view";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * A parchment scroll: wooden rollers either side of the paper. With
 * `unroll`, it opens out from the middle.
 */
export function Scroll({
  children,
  unroll = false,
  onClose,
}: {
  children: ReactNode;
  unroll?: boolean;
  onClose?: () => void;
}) {
  return (
    <div className="relative flex items-stretch [container-type:inline-size]">
      <Roller side="left" animate={unroll} />
      <div
        className={`relative -mx-1 min-w-0 flex-1 bg-[linear-gradient(180deg,#f3e6c4,#e6d1a0_45%,#d9bf86)] px-6 py-3 text-center text-[#3b2412] shadow-[inset_0_0_22px_#8a5a2a99,inset_0_6px_10px_-6px_#5a3a1a,inset_0_-6px_10px_-6px_#5a3a1a] ${
          unroll ? "scroll-paper" : ""
        }`}
      >
        {/* Fibres and foxing on the paper. */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-40 mix-blend-multiply [background-image:radial-gradient(circle_at_18%_30%,#b07a3a33_0_6%,transparent_18%),radial-gradient(circle_at_82%_70%,#a0602a2a_0_5%,transparent_16%),url(&quot;data:image/svg+xml,%3Csvg_xmlns='http://www.w3.org/2000/svg'_width='120'_height='120'%3E%3Cfilter_id='n'%3E%3CfeTurbulence_type='fractalNoise'_baseFrequency='0.9'_numOctaves='2'/%3E%3CfeColorMatrix_values='0_0_0_0_0.45_0_0_0_0_0.3_0_0_0_0_0.15_0_0_0_0.5_0'/%3E%3C/filter%3E%3Crect_width='100%25'_height='100%25'_filter='url(%23n)'/%3E%3C/svg%3E&quot;)]"
        />
        <div className="relative">{children}</div>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close the scroll"
            className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full text-xl leading-none text-[#5a3a1a]/80 active:bg-[#5a3a1a]/15"
          >
            ×
          </button>
        ) : null}
      </div>
      <Roller side="right" animate={unroll} />
    </div>
  );
}

function Roller({ side, animate }: { side: "left" | "right"; animate: boolean }) {
  return (
    <div
      aria-hidden
      className={`relative z-10 -my-2 flex w-4 shrink-0 flex-col items-center ${
        animate ? (side === "left" ? "scroll-roll-left" : "scroll-roll-right") : ""
      }`}
    >
      <span className="h-2 w-2.5 rounded-t-full bg-[linear-gradient(90deg,#3a200c,#8a5a2a,#2a1608)]" />
      <span className="w-4 flex-1 rounded-[0.4rem] bg-[linear-gradient(90deg,#4a2a10,#c9995a_35%,#e3c084_45%,#8a5a2a_75%,#3a200c)] shadow-[0_4px_10px_#000a]" />
      <span className="h-2 w-2.5 rounded-b-full bg-[linear-gradient(90deg,#3a200c,#8a5a2a,#2a1608)]" />
    </div>
  );
}

/**
 * The host's announcement, pinned to the top of every player's screen.
 * Anyone can close it; a new announcement opens it again.
 */
export function ProclamationBanner({
  announcement,
  hostName,
  buzz,
}: {
  announcement: Announcement | null;
  hostName: string | null;
  /** Also vibrate when a new one arrives (everyone but the host who sent it). */
  buzz: boolean;
}) {
  const [closedAt, setClosedAt] = useState<string | null>(null);
  useArrivalAlert(announcement?.at ?? null, buzz);
  if (!announcement || closedAt === announcement.at) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      // Keyed so each new announcement unrolls afresh.
      key={announcement.at}
      className="scroll-drop pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-40 mx-auto w-full max-w-lg px-3"
    >
      <div className="pointer-events-auto drop-shadow-[0_12px_24px_#000c]">
        <Scroll unroll onClose={() => setClosedAt(announcement.at)}>
          <p className="small-caps text-xs tracking-[0.25em] text-[#7a4a1e]">
            {hostName ? `Hear ye · from ${hostName}` : "Hear ye"}
          </p>
          <p className="mt-0.5 break-words font-[family-name:var(--font-display)] text-xl leading-snug">
            {announcement.text}
          </p>
        </Scroll>
      </div>
    </div>
  );
}

/**
 * When a new announcement arrives: the crier's bell on every device, and a
 * short double buzz where the phone can vibrate (not iPhones). Not for one
 * that was already up when the page loaded, so a reload stays quiet.
 */
function useArrivalAlert(at: string | null, buzz: boolean) {
  const seen = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const first = seen.current === undefined;
    const changed = at !== seen.current;
    seen.current = at;
    if (first || !changed || !at) return;
    playAnnouncementSound();
    if (buzz && typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      try {
        navigator.vibrate([180, 90, 180]);
      } catch {
        // Some browsers throw without a recent tap; nothing to do.
      }
    }
  }, [at, buzz]);
}

/** Host only: a quill button that opens a sheet for writing an announcement. */
export function ProclaimButton({
  current,
  raised,
  onSend,
}: {
  current: Announcement | null;
  /** Sit above the Reset button when it's showing. */
  raised: boolean;
  onSend: (text: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`fixed left-3 z-40 flex min-h-10 items-center gap-2 rounded-md border border-line/80 bg-[#120d0a]/75 px-3 font-[family-name:var(--font-display)] text-sm text-muted shadow-[0_6px_16px_#000a] backdrop-blur active:bg-panel-raised ${
          raised
            ? "bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))+3rem)]"
            : "bottom-[max(0.75rem,env(safe-area-inset-bottom))]"
        }`}
      >
        <QuillIcon />
        Announce
      </button>
      {open ? (
        <ProclaimSheet current={current} onSend={onSend} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}

function ProclaimSheet({
  current,
  onSend,
  onClose,
}: {
  current: Announcement | null;
  onSend: (text: string) => Promise<void>;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  async function send(value: string) {
    setBusy(true);
    try {
      await onSend(value);
      onClose();
    } catch {
      // The error banner shows what went wrong; keep the sheet open.
    } finally {
      setBusy(false);
    }
  }

  const trimmed = text.trim();
  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        // A tap on the dimmed backdrop closes the sheet.
        if (event.target === event.currentTarget) onClose();
      }}
      aria-labelledby="proclaim-title"
      className="mx-auto mb-0 mt-auto w-full max-w-lg rounded-t-2xl border border-b-0 border-line bg-[linear-gradient(180deg,#2b2018,#1a130e)] p-0 text-foreground backdrop:bg-black/70 lg:mb-auto lg:rounded-2xl lg:border-b"
    >
      <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
        <p className="small-caps text-xs tracking-[0.3em] text-gold">Host</p>
        <h2
          id="proclaim-title"
          className="font-[family-name:var(--font-display)] text-2xl text-[#f3e6c8]"
        >
          Announce to the village
        </h2>
        <p className="mt-1 text-base leading-snug text-muted">
          Everyone sees it on a scroll at the top of their screen, whatever they&rsquo;re doing.
        </p>

        <div className="mt-4">
          <Scroll>
            <p className="small-caps text-xs tracking-[0.25em] text-[#7a4a1e]">Hear ye</p>
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value.replace(/\s*\n\s*/g, " "))}
              maxLength={ANNOUNCEMENT_MAX_LENGTH}
              rows={2}
              autoFocus
              placeholder="Write your message…"
              aria-label="Announcement"
              className="mt-0.5 w-full resize-none bg-transparent text-center font-[family-name:var(--font-display)] text-xl leading-snug text-[#3b2412] placeholder:text-[#7a4a1e]/60 focus:outline-none"
            />
          </Scroll>
          <p className="mt-2 text-right text-sm tabular-nums text-muted">
            {text.length}/{ANNOUNCEMENT_MAX_LENGTH}
          </p>
        </div>

        <div className="mt-2 space-y-3">
          <Button disabled={busy || !trimmed} onClick={() => void send(trimmed)}>
            {current ? "Replace the announcement" : "Send to everyone"}
          </Button>
          {current ? (
            <Button variant="ghost" disabled={busy} onClick={() => void send("")}>
              Take down &ldquo;{current.text.length > 28 ? `${current.text.slice(0, 28)}…` : current.text}&rdquo;
            </Button>
          ) : null}
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </dialog>
  );
}

function QuillIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M17 3c-6 0-10 4-11 10l-2 4" strokeLinecap="round" />
      <path d="M17 3c0 6-4 9-9 10" />
      <path d="M8 9h4" strokeLinecap="round" />
    </svg>
  );
}
