// Tug of War's wire shapes. The framework types (accounts, join results,
// match-over) live in the kit; these are only the table's own state.

import type { CardSymbol } from './rules';

export type Seat = 'A' | 'B';
export type Phase = 'waiting' | 'choosing' | 'over';
export type Outcome = 'win' | 'lose' | 'draw';

export interface SeatView {
  seat: Seat;
  hand: CardSymbol[];
  picked: boolean;
  connected: boolean;
  captures: number;
  rematchVote: boolean;
  bot?: boolean;
  username?: string | null;
  rating?: number | null;
}

export interface OpponentView {
  seat: Seat;
  handCount: number;
  picked: boolean;
  connected: boolean;
  captures: number;
  rematchVote: boolean;
  bot?: boolean;
  username?: string | null;
  rating?: number | null;
}

export interface RoomState {
  phase: Phase;
  code: string;
  track: number;
  targetCaptures: number;
  turnSeconds: number;
  roundNumber: number;
  deadlineMs: number;
  paused: boolean;
  yourSeat: Seat;
  you: SeatView;
  opponent: OpponentView;
  winnerSeat: Seat | null;
  endReason: string | null;
  rated?: boolean;
}

export interface RoundResult {
  yourCard: string | null;
  opponentCard: string | null;
  outcome: Outcome;
  captured: boolean;
  opponentCaptured: boolean;
  track: number;
  yourCaptures: number;
  opponentCaptures: number;
  reason: 'reveal' | 'timeout';
  matchWinner: 'you' | 'opponent' | null;
}
