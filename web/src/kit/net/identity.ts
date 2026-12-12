import type { Identity } from '../types';

const STORAGE_KEY = 'gamekit.identity.v1';

// Keep guests and signed-in players from the previous deployments signed in.
const LEGACY_STORAGE_KEYS = ['tug-of-war.identity.v1', 'dragon-duel.identity.v1'];

function parseIdentity(raw: string | null): Identity | null {
  if (!raw) {
    return null;
  }

  const parsed = JSON.parse(raw) as Partial<Identity>;
  if (
    typeof parsed.playerId === 'string' &&
    typeof parsed.sessionToken === 'string' &&
    parsed.playerId.length >= 8 &&
    parsed.sessionToken.length >= 16
  ) {
    return { playerId: parsed.playerId, sessionToken: parsed.sessionToken };
  }

  return null;
}

export function loadIdentity(): Identity | null {
  try {
    const stored = parseIdentity(localStorage.getItem(STORAGE_KEY));
    if (stored) {
      return stored;
    }

    for (const key of LEGACY_STORAGE_KEYS) {
      const legacy = parseIdentity(localStorage.getItem(key));
      if (legacy) {
        saveIdentity(legacy);
        localStorage.removeItem(key);
        return legacy;
      }
    }
  } catch {
    // Corrupt or unavailable storage: start a fresh identity.
  }

  return null;
}

export function saveIdentity(identity: Identity): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
  } catch {
    // Private mode or blocked storage: the session still works until reload.
  }
}

export function clearIdentity(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage unavailable: nothing to clear.
  }
}
