// Keys owned by the framework: connection state, accounts, leaderboard and the
// server error catalogue. Games add their own keys on top of these.

export const baseEn = {
  'boot.offline': 'Could not reach the field.',
  'boot.connecting': 'Taking the field…',
  'boot.retry': 'Retry',

  'conn.reconnecting': 'Connection lost — reconnecting…',
  'conn.offline': 'Offline. Reload the page to rejoin.',
  'conn.offlineRetrying': 'Offline. Trying to reach the field…',
  'conn.connecting': 'Connecting…',

  'auth.title': 'Account',
  'auth.guest': 'Playing as a guest. Sign in to play ranked matches.',
  'auth.login': 'Sign in',
  'auth.register': 'Create account',
  'auth.username': 'Username',
  'auth.password': 'Password',
  'auth.submitLogin': 'Sign in',
  'auth.submitRegister': 'Create account',
  'auth.working': 'Working…',
  'auth.logout': 'Sign out',
  'auth.hint': 'Username 3–20 letters, digits, _ or -. Password at least 8 characters.',
  'auth.ratingLabel': 'Rating',
  'auth.record': '{wins}W · {losses}L · {draws}D · {games} played',
  'auth.rankedNote':
    'Quick matches between two accounts are ranked. Private rooms, bots and guests stay casual.',

  'leaderboard.title': 'Top duellists',
  'leaderboard.record': '{wins}/{games}',

  'language.label': 'Language',
  'toast.dismiss': 'Dismiss',

  'errors.invalidIdentity': 'Your saved session was rejected. Reload to start a new one.',
  'errors.helloRequired': 'Connection is not ready yet. Try again in a moment.',
  'errors.rateLimited': 'Too many actions. Please slow down.',
  'errors.alreadyInRoom': 'You are already in a room.',
  'errors.roomNotFound': 'Room not found. Check the code.',
  'errors.roomFull': 'That room is already full.',
  'errors.matchStarted': 'That match has already started.',
  'errors.notInRoom': 'You are not in a room.',
  'errors.notChoosing': 'The round is not accepting picks right now.',
  'errors.invalidPick': 'That card cannot be played now.',
  'errors.notOver': 'The match is not over yet.',
  'errors.offlineAction': 'You are offline. Reconnecting…',
  'errors.botFailed': 'Could not start the bot match. Please try again.',
  'errors.invalidUsername': 'Username must be 3–20 letters, digits, underscores or dashes.',
  'errors.weakPassword': 'Password must be 8–128 characters.',
  'errors.usernameTaken': 'That username is already taken.',
  'errors.invalidCredentials': 'Wrong username or password.',
  'errors.authRateLimited': 'Too many sign-in attempts. Wait a few minutes.',
  'errors.unknown': 'Something went wrong. Please try again.',
} as const;

export type BaseTranslationKey = keyof typeof baseEn;
