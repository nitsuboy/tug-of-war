// Framework-owned wire types. These are shared by every game: accounts,
// identity, matchmaking results and the generic match-over event. Game-specific
// state (the table, seats, rounds) lives in the game module.

export interface AccountView {
  username: string;
  rating: number;
  games: number;
  wins: number;
  losses: number;
  draws: number;
}

export interface AuthResult {
  ok: boolean;
  error: string | null;
  playerId: string | null;
  sessionToken: string | null;
  account: AccountView | null;
}

export interface LeaderboardRow {
  rank: number;
  username: string;
  rating: number;
  games: number;
  wins: number;
}

export interface JoinResult {
  ok: boolean;
  error: string | null;
  roomCode: string | null;
  queued: boolean;
  reattached: boolean;
}

export interface HelloResult {
  playerId: string;
  sessionToken: string;
  account?: AccountView | null;
}

export interface Identity {
  playerId: string;
  sessionToken: string;
}

/** Broadcast when a match ends. `reason` is the game's own end code. */
export interface MatchOver {
  winner: 'you' | 'opponent';
  reason: string;
  ratingDelta?: number | null;
  newRating?: number | null;
}

export type ConnectionStatus = 'connecting' | 'online' | 'reconnecting' | 'offline';
