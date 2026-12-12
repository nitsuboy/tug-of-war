import { useCallback, useEffect, useRef, useState } from 'react';import {
  HubConnection,
  HubConnectionBuilder,
  HubConnectionState,
  LogLevel,
} from '@microsoft/signalr';
import type {
  AccountView,
  AuthResult,
  ConnectionStatus,
  HelloResult,
  LeaderboardRow,
  MatchOver,
} from '../types';
import { clearIdentity, loadIdentity, saveIdentity } from './identity';
import type { BaseTranslationKey } from '../i18n';

const HUB_URL = import.meta.env.VITE_HUB_URL ?? '/hub';

const RETRY_DELAYS = [0, 1000, 2000, 3000, 5000, 8000, 13000, 21000];

const ERROR_KEYS: Record<string, BaseTranslationKey> = {
  invalid_identity: 'errors.invalidIdentity',
  hello_required: 'errors.helloRequired',
  rate_limited: 'errors.rateLimited',
  already_in_room: 'errors.alreadyInRoom',
  room_not_found: 'errors.roomNotFound',
  room_full: 'errors.roomFull',
  match_started: 'errors.matchStarted',
  not_in_room: 'errors.notInRoom',
  not_choosing: 'errors.notChoosing',
  invalid_pick: 'errors.invalidPick',
  not_over: 'errors.notOver',
  invalid_username: 'errors.invalidUsername',
  weak_password: 'errors.weakPassword',
  username_taken: 'errors.usernameTaken',
  invalid_credentials: 'errors.invalidCredentials',
  auth_rate_limited: 'errors.authRateLimited',
};

function errorCode(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  const marker = raw.lastIndexOf('HubException:');
  return (marker >= 0 ? raw.slice(marker + 'HubException:'.length) : raw).trim();
}

/** Translates a thrown hub error into a dictionary key. */
export function errorKey(error: unknown): BaseTranslationKey {
  return ERROR_KEYS[errorCode(error)] ?? 'errors.unknown';
}

/** Translates a string error code from a result DTO into a dictionary key. */
export function errorKeyForCode(code: string | null): BaseTranslationKey {
  if (!code) {
    return 'errors.unknown';
  }
  return ERROR_KEYS[code] ?? 'errors.unknown';
}

/**
 * The game-specific callbacks. The framework owns the connection, identity,
 * accounts and leaderboard; it forwards the game's events so the game hook can
 * keep its own state.
 */
export interface GameConnectionOptions {
  /** The `RoomState` event. Payload is a game-specific DTO. */
  onRoomState?: (payload: unknown) => void;
  /** The `RoundResult` event. Payload is a game-specific DTO. */
  onRoundResult?: (payload: unknown) => void;
  /** The generic `MatchOver` event. */
  onMatchOver?: (over: MatchOver) => void;
  /** Called when the active identity is dropped, so the game can clear state. */
  onReset?: () => void;
}

export interface GameConnection {
  status: ConnectionStatus;
  /** True once the first connection attempt has finished, successful or not. */
  booted: boolean;
  account: AccountView | null;
  leaderboard: LeaderboardRow[];
  error: BaseTranslationKey | null;
  setError: (key: BaseTranslationKey | null) => void;
  dismissError: () => void;
  refreshLeaderboard: () => void;
  /** Invokes a hub method, reporting transport and hub errors through `error`. */
  call: <T>(method: string, ...args: unknown[]) => Promise<T | null>;
  /** Resolves true when the credentials were accepted. */
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

interface ConnectionState {
  status: ConnectionStatus;
  booted: boolean;
  account: AccountView | null;
  leaderboard: LeaderboardRow[];
  error: BaseTranslationKey | null;
}

const INITIAL: ConnectionState = {
  status: 'connecting',
  booted: false,
  account: null,
  leaderboard: [],
  error: null,
};

/**
 * Owns the SignalR connection for one game deployment: guest/account identity,
 * automatic reconnects, the account profile and the leaderboard. Game modules
 * build their own hook on top of this and receive the `RoomState`, `RoundResult`
 * and `MatchOver` events through {@link GameConnectionOptions}.
 */
export function useGameConnection(options: GameConnectionOptions = {}): GameConnection {
  const [state, setState] = useState<ConnectionState>(INITIAL);
  const connectionRef = useRef<HubConnection | null>(null);
  // Keep the latest callbacks without restarting the connection effect.
  const optionsRef = useRef(options);
  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    let cancelled = false;
    let retryHandle: number | undefined;

    const applyHello = (result: HelloResult) => {
      saveIdentity(result);
      if (!cancelled) {
        setState((previous) => ({ ...previous, account: result.account ?? null }));
      }
    };

    // A stored account session can expire or be revoked. Drop it and come back
    // as a guest instead of leaving the client stuck on invalid_identity.
    const hello = async (connection: HubConnection) => {
      const stored = loadIdentity();
      try {
        const result = await connection.invoke<HelloResult>(
          'Hello',
          stored?.playerId ?? null,
          stored?.sessionToken ?? null,
        );
        applyHello(result);
        return result;
      } catch (error) {
        if (!stored || errorCode(error) !== 'invalid_identity') {
          throw error;
        }

        clearIdentity();
        const result = await connection.invoke<HelloResult>('Hello', null, null);
        applyHello(result);
        return result;
      }
    };

    const loadLeaderboard = async (connection: HubConnection) => {
      try {
        const rows = await connection.invoke<LeaderboardRow[]>('Leaderboard', 5);
        if (!cancelled) {
          setState((previous) => ({ ...previous, leaderboard: rows }));
        }
      } catch {
        // Leaderboard is decorative; never block play on it.
      }
    };

    const refreshProfile = async (connection: HubConnection) => {
      try {
        const account = await connection.invoke<AccountView | null>('Profile');
        if (!cancelled) {
          setState((previous) => ({ ...previous, account: account ?? null }));
        }
      } catch {
        // Keep the last known snapshot.
      }
    };

    const start = async (announce = true) => {
      if (announce) {
        setState((previous) => ({ ...previous, status: 'connecting' }));
      }
      const connection = new HubConnectionBuilder()
        .withUrl(HUB_URL, { withCredentials: false })
        .withAutomaticReconnect(RETRY_DELAYS)
        .configureLogging(import.meta.env.DEV ? LogLevel.Warning : LogLevel.Error)
        .build();

      connection.on('RoomState', (payload: unknown) => {
        // Any room state means the client is in sync again: drop stale errors.
        setState((previous) => ({ ...previous, error: null }));
        optionsRef.current.onRoomState?.(payload);
      });
      connection.on('RoundResult', (payload: unknown) => {
        optionsRef.current.onRoundResult?.(payload);
      });
      connection.on('MatchOver', (over: MatchOver) => {
        setState((previous) => ({
          ...previous,
          account:
            over.newRating != null && previous.account
              ? { ...previous.account, rating: over.newRating }
              : previous.account,
        }));

        if (over.newRating != null) {
          void refreshProfile(connection);
        }
        void loadLeaderboard(connection);
        optionsRef.current.onMatchOver?.(over);
      });

      connection.onreconnecting(() => {
        setState((previous) => ({ ...previous, status: 'reconnecting' }));
      });

      connection.onreconnected(async () => {
        try {
          await hello(connection);
          setState((previous) => ({ ...previous, status: 'online' }));
          void loadLeaderboard(connection);
        } catch {
          setState((previous) => ({ ...previous, status: 'offline' }));
        }
      });

      connection.onclose(() => {
        setState((previous) => ({ ...previous, status: 'offline' }));
      });

      try {
        await connection.start();
        if (cancelled) {
          await connection.stop();
          return;
        }

        await hello(connection);
        connectionRef.current = connection;
        setState((previous) => ({
          ...previous,
          status: 'online',
          booted: true,
        }));
        void loadLeaderboard(connection);
      } catch {
        if (cancelled) {
          return;
        }

        setState((previous) => ({
          ...previous,
          status: 'offline',
          booted: true,
        }));
        retryHandle = window.setTimeout(() => void start(false), 4000);
      }
    };

    void start();

    return () => {
      cancelled = true;
      if (retryHandle !== undefined) {
        window.clearTimeout(retryHandle);
      }
      const connection = connectionRef.current;
      connectionRef.current = null;
      void connection?.stop();
    };
  }, []);

  const setError = useCallback((key: BaseTranslationKey | null) => {
    setState((previous) => ({ ...previous, error: key }));
  }, []);

  const dismissError = useCallback(() => {
    setState((previous) => ({ ...previous, error: null }));
  }, []);

  const call = useCallback(async <T,>(method: string, ...args: unknown[]): Promise<T | null> => {
    const connection = connectionRef.current;
    if (!connection || connection.state !== HubConnectionState.Connected) {
      setState((previous) => ({ ...previous, error: 'errors.offlineAction' }));
      return null;
    }

    try {
      return (await connection.invoke(method, ...args)) as T;
    } catch (error) {
      setState((previous) => ({ ...previous, error: errorKey(error) }));
      return null;
    }
  }, []);

  const refreshLeaderboard = useCallback(() => {
    const connection = connectionRef.current;
    if (!connection || connection.state !== HubConnectionState.Connected) {
      return;
    }

    void connection
      .invoke<LeaderboardRow[]>('Leaderboard', 5)
      .then((rows) => setState((previous) => ({ ...previous, leaderboard: rows })))
      .catch(() => {
        // Leaderboard is decorative; never block play on it.
      });
  }, []);

  const authenticate = useCallback(
    async (method: 'Login' | 'Register', username: string, password: string) => {
      const result = await call<AuthResult>(method, username, password);
      if (!result) {
        return false;
      }

      if (!result.ok || !result.playerId || !result.sessionToken) {
        setError(errorKeyForCode(result.error));
        return false;
      }

      saveIdentity({
        playerId: result.playerId,
        sessionToken: result.sessionToken,
      });
      setState((previous) => ({
        ...previous,
        account: result.account,
        error: null,
      }));
      refreshLeaderboard();
      return true;
    },
    [call, refreshLeaderboard, setError],
  );

  const login = useCallback(
    (username: string, password: string) => authenticate('Login', username, password),
    [authenticate],
  );

  const register = useCallback(
    (username: string, password: string) => authenticate('Register', username, password),
    [authenticate],
  );

  const logout = useCallback(async () => {
    await call('Logout');

    const connection = connectionRef.current;
    if (!connection || connection.state !== HubConnectionState.Connected) {
      return;
    }

    try {
      const guest = await connection.invoke<HelloResult>('Hello', null, null);
      saveIdentity(guest);
      setState((previous) => ({
        ...previous,
        account: null,
        error: null,
      }));
      optionsRef.current.onReset?.();
    } catch {
      setError('errors.unknown');
    }
  }, [call, setError]);

  return {
    status: state.status,
    booted: state.booted,
    account: state.account,
    leaderboard: state.leaderboard,
    error: state.error,
    setError,
    dismissError,
    refreshLeaderboard,
    call,
    login,
    register,
    logout,
  };
}

// Re-exported so game hooks can type their join results without importing the
// framework's internal module layout.
export type { JoinResult } from '../types';
