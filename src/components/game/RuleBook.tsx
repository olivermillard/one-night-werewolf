"use client";

import { MiniRole, TEAM_LABEL } from "@/components/cards/RoleCard";
import { NightTimeline } from "@/components/game/NightTimeline";
import { Flourish, SectionHeading } from "@/components/game/ui";
import {
  ALL_ROLE_CARDS,
  ROLE_INFO,
  publicNightSteps,
  type HouseRules,
  type Role,
} from "@/lib/game";
import { useEffect, useRef, useState, type ReactNode } from "react";

/** Night order first, then the cards that never wake, alphabetically. */
function byNightOrder(a: Role, b: Role): number {
  const x = ROLE_INFO[a];
  const y = ROLE_INFO[b];
  if (x.nightOrder !== null && y.nightOrder !== null) {
    return x.nightOrder - y.nightOrder || x.name.localeCompare(y.name);
  }
  if (x.nightOrder !== null) return -1;
  if (y.nightOrder !== null) return 1;
  return x.name.localeCompare(y.name);
}

/**
 * A "Rules" button pinned to the bottom-right of every screen. It opens the
 * rule book over whatever is on screen, so nothing in the game is lost.
 * In a game, pass the deck to show "this game" by default.
 */
export function RuleBookButton({
  deck,
  houseRules,
}: {
  deck?: Role[];
  houseRules?: HouseRules;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-3 z-40 flex min-h-10 items-center gap-2 rounded-md border border-line/80 bg-[#120d0a]/75 px-3 font-[family-name:var(--font-display)] text-sm text-muted shadow-[0_6px_16px_#000a] backdrop-blur active:bg-panel-raised"
      >
        <BookIcon />
        Rules
      </button>
      {open ? (
        <RuleBook deck={deck} houseRules={houseRules} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}

function RuleBook({
  deck,
  houseRules,
  onClose,
}: {
  deck?: Role[];
  houseRules?: HouseRules;
  onClose: () => void;
}) {
  const hasGame = Boolean(deck && deck.length);
  const [scope, setScope] = useState<"game" | "all">(hasGame ? "game" : "all");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    // Keep the page underneath from scrolling while the book is open.
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
      dialog?.close();
    };
  }, []);

  const shownDeck = scope === "game" && deck ? deck : ALL_ROLE_CARDS;
  const roles = [...new Set(shownDeck)].sort(byNightOrder);
  const classic = roles.filter((role) => !ROLE_INFO[role].custom);
  const custom = roles.filter((role) => ROLE_INFO[role].custom);
  const stepNumber = new Map(
    publicNightSteps(shownDeck).map((step, index) => [step, index + 1]),
  );

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      aria-labelledby="rulebook-title"
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-background p-0 text-foreground backdrop:bg-black/70"
    >
      <div className="sticky top-0 z-10 border-b border-line bg-background/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-5 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          <div className="min-w-0 flex-1">
            <p className="small-caps text-xs tracking-[0.3em] text-gold">The rule book</p>
            <h1
              id="rulebook-title"
              className="truncate font-[family-name:var(--font-display)] text-2xl leading-tight text-[#f3e6c8]"
            >
              How the night is played
            </h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-10 shrink-0 rounded-md border border-line bg-panel/80 px-4 font-[family-name:var(--font-display)] text-base text-foreground active:bg-panel-raised"
          >
            Close
          </button>
        </div>
        {hasGame ? (
          <div className="mx-auto flex w-full max-w-3xl gap-2 px-5 pb-3" role="tablist">
            <ScopeTab selected={scope === "game"} onClick={() => setScope("game")}>
              This game&rsquo;s cards
            </ScopeTab>
            <ScopeTab selected={scope === "all"} onClick={() => setScope("all")}>
              Every card
            </ScopeTab>
          </div>
        ) : null}
      </div>

      <div className="mx-auto w-full max-w-3xl px-5 pb-[max(3rem,env(safe-area-inset-bottom))] pt-4">
        <nav aria-label="Rule book sections" className="mb-2 flex flex-wrap justify-center gap-x-5 gap-y-1 text-base">
          <JumpLink target="rules-play">How to play</JumpLink>
          <JumpLink target="rules-winning">Winning</JumpLink>
          <JumpLink target="rules-order">Night order</JumpLink>
          <JumpLink target="rules-cards">The cards</JumpLink>
        </nav>

        <Section id="rules-play" title="How to play">
          <ol className="space-y-3 text-lg leading-snug">
            <Step n={1} name="Deal">
              Every player draws one card and the last three go face down in the center. Look at
              your card once. That is who you are, for now.
            </Step>
            <Step n={2} name="Night">
              Everyone closes their eyes. The cards wake one at a time in a fixed order and your
              phone tells you when it is your turn. Cards can be looked at, swapped and stolen.
            </Step>
            <Step n={3} name="Day">
              Open your eyes and talk until the candle burns out. Claim a role, tell the truth,
              or lie. You can&rsquo;t look at your card again.
            </Step>
            <Step n={4} name="Vote">
              Vote for up to two other players, or skip. The two players with the most votes
              die, as long as they got at least two votes each. If a tie means it isn&rsquo;t
              clear who dies, the tied players face a tie-break: one vote each. If it&rsquo;s
              still tied, everyone in that tie dies.
            </Step>
            <Step n={5} name="Reveal">
              Every card is turned over and the night is replayed step by step.
            </Step>
          </ol>
          <p className="mt-4 rounded-lg border border-line bg-panel/70 px-4 py-3 text-lg leading-snug text-[#f3e6c8]">
            You are the card you hold at the end of the night, not the one you were dealt. If
            your card was swapped, you play for its team, even if you never saw it.
          </p>
        </Section>

        <Section id="rules-winning" title="Winning">
          <ul className="space-y-3 text-lg leading-snug">
            <Win who="The village">
              {houseRules
                ? houseRules.allWerewolvesMustDie
                  ? "Wins if every Werewolf among the players dies (this game's house rule)."
                  : "Wins if at least one Werewolf among the players dies."
                : "Wins if a Werewolf dies. With the host's house rule on, every Werewolf among the players must die."}{" "}
              If every Werewolf is in the center, the village wins only if nobody dies.
            </Win>
            <Win who="The werewolf team">
              Wins if the Werewolves survive the vote. If no player holds a Werewolf, the Minion
              wins as long as someone other than the Minion dies.
            </Win>
            <Win who="The Tanner">
              Wins only by dying. If the Tanner dies, the werewolf team can&rsquo;t win.
            </Win>
            {roles.includes("poacher") ? (
              <Win who="The Poacher">
                Wins if their mark dies, alongside whoever else wins.
              </Win>
            ) : null}
          </ul>
          {roles.includes("hunter") ? (
            <p className="mt-3 text-base leading-snug text-muted">
              If the Hunter dies, everyone the Hunter voted for dies too.
            </p>
          ) : null}
        </Section>

        <Section id="rules-order" title="Order of the night">
          <p className="-mt-1 mb-4 text-center text-base text-muted">
            {scope === "game"
              ? "Every card in this game's deck, in the order it is called. Three cards are in the center, so some steps may have no one awake."
              : "Every card there is, in the order it is called. Only the cards in the deck are called."}
          </p>
          <NightTimeline deck={shownDeck} />
        </Section>

        <Section id="rules-cards" title="The cards">
          <RoleList roles={classic} stepNumber={stepNumber} deck={shownDeck} />
          {custom.length ? (
            <>
              <h3 className="small-caps mb-3 mt-8 text-center text-sm tracking-[0.25em] text-muted">
                Custom cards
              </h3>
              <p className="-mt-2 mb-4 text-center text-base text-muted">
                Original to this game, not part of the classic set.
              </p>
              <RoleList roles={custom} stepNumber={stepNumber} deck={shownDeck} />
            </>
          ) : null}
        </Section>

        <Flourish className="mx-auto mt-10 max-w-[14rem]" />
      </div>
    </dialog>
  );
}

function RoleList({
  roles,
  stepNumber,
  deck,
}: {
  roles: Role[];
  stepNumber: Map<string, number>;
  deck: Role[];
}) {
  return (
    <ul className="grid gap-3 lg:grid-cols-2">
      {roles.map((role) => {
        const info = ROLE_INFO[role];
        const copies = deck.filter((card) => card === role).length;
        const wakes = wakeLabel(role, stepNumber);
        return (
          <li
            key={role}
            className="flex gap-3 rounded-xl border border-line bg-[linear-gradient(180deg,#2b2018,#1e1611)] p-3"
          >
            <div className="w-16 shrink-0">
              <MiniRole role={role} size="sm" bare />
            </div>
            <div className="min-w-0">
              <p className="font-[family-name:var(--font-display)] text-xl leading-tight text-[#f3e6c8]">
                {info.name}
                {copies > 1 ? <span className="ml-1.5 text-base text-muted">×{copies}</span> : null}
              </p>
              <p className="small-caps mt-0.5 text-xs tracking-[0.15em] text-gold">
                {TEAM_LABEL[info.team]} · {wakes}
              </p>
              <p className="mt-1.5 leading-snug text-[#e6d8ba]">{info.rules}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** "Wakes 4th" by its place in the night called for this deck. */
function wakeLabel(role: Role, stepNumber: Map<string, number>): string {
  if (ROLE_INFO[role].nightOrder === null) return "Never wakes";
  const step =
    role === "werewolf"
      ? "werewolves"
      : role === "mason"
        ? "masons"
        : role === "mad_seer"
          ? "seer"
          : role === "doppelganger"
            ? "doppelganger_copy"
            : role;
  const n = stepNumber.get(step);
  return n ? `Wakes ${ordinal(n)}` : "Wakes at night";
}

function ordinal(n: number): string {
  const suffix =
    n % 100 >= 11 && n % 100 <= 13
      ? "th"
      : ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
  return `${n}${suffix}`;
}

/** Scrolls within the book without touching the page URL. */
function JumpLink({ target, children }: { target: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => document.getElementById(target)?.scrollIntoView({ behavior: "smooth" })}
      className="min-h-9 text-gold underline-offset-4 active:underline"
    >
      {children}
    </button>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-32">
      <SectionHeading>{title}</SectionHeading>
      {children}
    </section>
  );
}

function Step({ n, name, children }: { n: number; name: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="w-6 shrink-0 text-right font-[family-name:var(--font-display)] text-xl text-gold">
        {n}.
      </span>
      <span>
        <span className="font-[family-name:var(--font-display)] text-xl text-[#f3e6c8]">{name}. </span>
        <span className="text-[#e6d8ba]">{children}</span>
      </span>
    </li>
  );
}

function Win({ who, children }: { who: string; children: ReactNode }) {
  return (
    <li>
      <span className="font-[family-name:var(--font-display)] text-xl text-[#f3e6c8]">{who}. </span>
      <span className="text-[#e6d8ba]">{children}</span>
    </li>
  );
}

function ScopeTab({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`min-h-10 flex-1 rounded-md border px-3 font-[family-name:var(--font-display)] text-base transition-colors duration-150 ${
        selected
          ? "border-gold bg-[#3a2a14] text-[#f3e6c8]"
          : "border-line bg-panel/60 text-muted active:bg-panel-raised"
      }`}
    >
      {children}
    </button>
  );
}

function BookIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M10 5c-2-1.5-4.5-2-7-1.5v12c2.5-.5 5 0 7 1.5 2-1.5 4.5-2 7-1.5v-12c-2.5-.5-5 0-7 1.5Z" />
      <path d="M10 5v12" />
    </svg>
  );
}
