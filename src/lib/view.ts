import type { EndSoundId } from "@/lib/settings";
import type { CalledNightStep } from "@/lib/game/night";
import type {
  FlashReveal,
  HouseRules,
  NightLogEntry,
  NightMessage,
  NightPrompt,
  PoacherMarks,
  Phase,
  Role,
  WinResult,
} from "@/lib/game";

export interface PublicPlayer {
  id: string;
  name: string;
  isHost: boolean;
  ready: boolean;
}

export interface PublicRoom {
  id: string;
  code: string;
  phase: Phase;
  viewVersion: number;
  players: PublicPlayer[];
  deck: Role[];
  dayTimerSeconds: number;
  dayEndsAt: string | null;
  hostPlayerId: string | null;
  round: number;
  houseRules: HouseRules;
  /** Host's choice of sound when the last vote is in. */
  endSound: EndSoundId;
  /** The host's message to everyone, shown as a scroll. */
  announcement: Announcement | null;
}

export interface Announcement {
  text: string;
  /** When it was sent (ISO). A new one re-opens a scroll someone closed. */
  at: string;
}

/** Longest host announcement, in characters. */
export const ANNOUNCEMENT_MAX_LENGTH = 140;

export interface RevealPayload {
  votes: Record<string, string[]>;
  tally: Record<string, number>;
  deaths: string[];
  winners: WinResult;
  originalPlayers: Record<string, Role>;
  finalPlayers: Record<string, Role>;
  originalCenter: Role[];
  finalCenter: Role[];
  doppelgangerCopy: Role | null;
  nightLog: NightLogEntry[];
  /** Poacher marks: the mark on the Poacher card, and on a Doppelgänger that copied it. */
  marks: PoacherMarks;
  /** Every Messenger note, with its sender. */
  messages: NightMessage[];
  houseRules: HouseRules;
  /** The tie-break, if one was held. */
  runoff: {
    candidates: string[];
    seats: number;
    votes: Record<string, string[]>;
    tally: Record<string, number>;
  } | null;
}

export interface PrivateView {
  originalRole: Role | null;
  prompt: NightPrompt | null;
  flash: FlashReveal | null;
  eyesClosed: boolean;
  myVotes: string[];
  /** True once this player has voted or skipped. */
  hasVoted: boolean;
  voteCount: number;
  playerCount: number;
  reveal: RevealPayload | null;
  /** Anonymous Messenger notes sent to this player, shown from dawn on. */
  messages: string[];
}

export interface NightProgress {
  /** Steps the narrator calls for this deck, in order (public). */
  steps: CalledNightStep[];
  /** Index into steps of the step being played; steps.length when done. */
  current: number;
}

/** The face-down cards players pick from at the deal. */
export interface TableView {
  /** One entry per card on the table; true once someone has taken it. */
  taken: boolean[];
  /** The card this player took, if any. */
  mySlot: number | null;
}

/** Host only: who the game is waiting on in the current phase. */
export interface WaitingOn {
  action: string;
  names: string[];
}

export interface GameView {
  room: PublicRoom;
  me: PublicPlayer;
  private: PrivateView;
  night: NightProgress | null;
  /** A tie-break vote in progress: the tied players and how many will die. */
  runoff: { candidates: string[]; seats: number; locked: string[] } | null;
  table: TableView | null;
  waitingOn: WaitingOn | null;
  /** The deployment that produced this view; see next.config.ts. */
  buildId?: string;
}

export interface SessionPayload {
  roomCode: string;
  playerId: string;
  token: string;
  name: string;
}
