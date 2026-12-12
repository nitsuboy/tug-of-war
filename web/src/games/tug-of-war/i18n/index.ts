import { useI18n } from '@kit/i18n';
import type { BaseTranslationKey, Dictionaries, TranslateParams } from '@kit/i18n';
import { gameEn } from './en';
import type { GameTranslationKey } from './en';
import { gamePt } from './pt';
import { gameZh } from './zh';

/** Every key the deployed app understands: framework plus this game. */
export type TranslationKey = BaseTranslationKey | GameTranslationKey;

export const tugOfWarI18n: Dictionaries = {
  en: gameEn,
  pt: gamePt,
  zh: gameZh,
};

/**
 * Typed view over the framework's translation hook. Games know the union of
 * their own keys and the base keys, so call sites stay checked while the kit
 * itself only depends on the base set.
 */
export function useGameI18n() {
  const { lang, setLang, t } = useI18n();
  return {
    lang,
    setLang,
    t: t as (key: TranslationKey, params?: TranslateParams) => string,
  };
}

/** Card rules shown on the lobby sheet, in display order. */
export const RULES_KEYS = [
  'rules.1',
  'rules.2',
  'rules.3',
  'rules.4',
  'rules.5',
  'rules.6',
  'rules.7',
  'rules.8',
] as const;
