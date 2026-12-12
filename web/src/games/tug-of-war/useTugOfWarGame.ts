import { useCallback, useEffect, useRef, useState } from 'react';
import { errorKeyForCode, useGameConnection } from '@kit/net/useGameConnection';
import type { JoinResult, MatchOver } from '@kit/types';
import type { RoomState, RoundResult } from './game/types';

/** Rebuilds the match-over summary when a `MatchOver` event was missed. */
function deriveOver(room: RoomState): MatchOver | null {
  if (room.phase !== 'over' || !room.winnerSeat) {
    return null;
  }
  return {
    winner: room.winnerSeat === room.yourSeat ? 'you' : 'opponent',
    reason: room.endReason ?? 'captures',
  };
}

/**
 * Tug of War's client state. The framework hook owns the connection, identity
 * and accounts; this hook keeps the table's own room, round and result
 * state and exposes the game's actions.
 */
export function useTugOfWarGame() {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [round, setRound] = useState<RoundResult | null>(null);
  const [over, setOver] = useState<MatchOver | null>(null);
  const [queued, setQueued] = useState(false);
  const [vsBot, setVsBot] = useState(false);
  const roundTimerRef = useRef<number | null>(null);

  const reset = useCallback(() => {
    setRoom(null);
    setRound(null);
    setOver(null);
    setQueued(false);
    setVsBot(false);
  }, []);

  const connection = useGameConnection({
    onRoomState: (payload) => {
      const next = payload as RoomState;
      setRoom(next);
      setQueued(false);
      setVsBot(next.opponent.bot === true);
      setOver((previous) =>
        next.phase === 'over' ? previous ?? deriveOver(next) : null,
      );
    },
    onRoundResult: (payload) => {
      setRound(payload as RoundResult);
      if (roundTimerRef.current !== null) {
        window.clearTimeout(roundTimerRef.current);
      }
      roundTimerRef.current = window.setTimeout(() => {
        setRound(null);
      }, 2400);
    },
    onMatchOver: (nextOver) => setOver(nextOver),
    onReset: reset,
  });

  useEffect(
    () => () => {
      if (roundTimerRef.current !== null) {
        window.clearTimeout(roundTimerRef.current);
      }
    },
    [],
  );

  const { call, setError, login: authenticateLogin, register: authenticateRegister } = connection;

  const createRoom = useCallback(async () => {
    const result = await call<JoinResult>('CreateRoom');
    if (result && !result.ok) {
      setError(errorKeyForCode(result.error));
    }
  }, [call, setError]);

  const joinRoom = useCallback(
    async (code: string) => {
      const result = await call<JoinResult>('JoinRoom', code);
      if (result && !result.ok) {
        setError(errorKeyForCode(result.error));
      }
    },
    [call, setError],
  );

  const quickMatch = useCallback(async () => {
    const result = await call<JoinResult>('QuickMatch');
    if (!result) {
      return;
    }

    if (!result.ok) {
      setError(errorKeyForCode(result.error));
      return;
    }

    setQueued(result.queued);
  }, [call, setError]);

  const playBot = useCallback(async () => {
    const result = await call<JoinResult>('PlayBot');
    if (result && !result.ok) {
      setError(errorKeyForCode(result.error));
    }
  }, [call, setError]);

  const pick = useCallback(
    async (handIndex: number) => {
      await call('SubmitPick', handIndex);
    },
    [call],
  );

  const rematch = useCallback(async () => {
    await call('Rematch');
  }, [call]);

  const cancelQueue = useCallback(async () => {
    await call('CancelQueue');
    setQueued(false);
  }, [call]);

  const leave = useCallback(async () => {
    await call('Leave');
    setRoom(null);
    setRound(null);
    setOver(null);
    setQueued(false);
    setVsBot(false);
  }, [call]);

  const login = useCallback(
    async (username: string, password: string) => {
      if (await authenticateLogin(username, password)) {
        setQueued(false);
      }
    },
    [authenticateLogin],
  );

  const register = useCallback(
    async (username: string, password: string) => {
      if (await authenticateRegister(username, password)) {
        setQueued(false);
      }
    },
    [authenticateRegister],
  );

  return {
    state: {
      status: connection.status,
      booted: connection.booted,
      error: connection.error,
      account: connection.account,
      leaderboard: connection.leaderboard,
      room,
      round,
      over,
      queued,
      vsBot,
    },
    actions: {
      createRoom,
      joinRoom,
      quickMatch,
      playBot,
      pick,
      rematch,
      leave,
      cancelQueue,
      dismissError: connection.dismissError,
      login,
      register,
      logout: connection.logout,
    },
  };
}
