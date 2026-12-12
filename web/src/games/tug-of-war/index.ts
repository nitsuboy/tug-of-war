import { tugOfWarI18n } from './i18n';

/**
 * Deployment descriptor for Tug of War. A different game module exposes the
 * same shape, and the app wiring (`main.tsx`, `App.tsx`) is the only thing that
 * needs to change to deploy it.
 */
export const tugOfWarModule = {
  id: 'tug-of-war',
  title: 'Tug of War',
  i18n: tugOfWarI18n,
} as const;
