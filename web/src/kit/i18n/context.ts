import { createContext } from 'react';

export type Lang = 'en' | 'pt' | 'zh';

export type TranslateParams = Record<string, string | number>;

export interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string, params?: TranslateParams) => string;
}

export interface LanguageOption {
  code: Lang;
  label: string;
  short: string;
}

/** A full set of dictionaries: one map of keys per supported language. */
export type Dictionaries = Record<Lang, Record<string, string>>;

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'pt', label: 'Português', short: 'PT' },
  { code: 'zh', label: '中文', short: '中文' },
];

export const LANGUAGE_STORAGE_KEY = 'gamekit.language.v1';

/** Previous keys, read once so an existing player keeps their language. */
export const LEGACY_LANGUAGE_STORAGE_KEYS = ['tug-of-war.language.v1'];

export const I18nContext = createContext<I18nValue | null>(null);
