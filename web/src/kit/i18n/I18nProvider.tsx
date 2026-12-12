import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { baseEn } from './base';
import { basePt } from './base.pt';
import { baseZh } from './base.zh';
import {
  I18nContext,
  LANGUAGE_STORAGE_KEY,
  LEGACY_LANGUAGE_STORAGE_KEYS,
} from './context';
import type { Dictionaries, Lang, TranslateParams } from './context';

function isLang(value: string | null): value is Lang {
  return value === 'en' || value === 'pt' || value === 'zh';
}

function readStoredLang(): Lang | null {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLang(stored)) {
      return stored;
    }

    for (const key of LEGACY_LANGUAGE_STORAGE_KEYS) {
      const legacy = window.localStorage.getItem(key);
      if (isLang(legacy)) {
        window.localStorage.setItem(LANGUAGE_STORAGE_KEY, legacy);
        window.localStorage.removeItem(key);
        return legacy;
      }
    }
  } catch {
    // Storage can be unavailable (private mode).
  }

  return null;
}

function detectLang(): Lang {
  const stored = readStoredLang();
  if (stored) {
    return stored;
  }

  const candidates = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of candidates) {
    const lower = tag.toLowerCase();
    if (lower.startsWith('pt')) {
      return 'pt';
    }
    if (lower.startsWith('zh')) {
      return 'zh';
    }
  }

  return 'en';
}

function format(template: string, params?: TranslateParams): string {
  if (!params) {
    return template;
  }
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

const BASE: Dictionaries = { en: baseEn, pt: basePt, zh: baseZh };

/**
 * Merges the framework dictionaries with the selected game's dictionaries.
 * Game keys win on collision, so a game can override a generic string if it
 * really needs to.
 */
export function I18nProvider({
  game,
  children,
}: {
  game: Dictionaries;
  children: ReactNode;
}) {
  const [lang, setLangState] = useState<Lang>(() => detectLang());

  const dictionaries = useMemo<Dictionaries>(
    () => ({
      en: { ...BASE.en, ...game.en },
      pt: { ...BASE.pt, ...game.pt },
      zh: { ...BASE.zh, ...game.zh },
    }),
    [game],
  );

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // Storage can be unavailable (private mode); the choice simply is not persisted.
    }
  }, [lang]);

  const setLang = useCallback((next: Lang) => setLangState(next), []);

  const t = useCallback(
    (key: string, params?: TranslateParams) => {
      const dictionary = dictionaries[lang] ?? dictionaries.en;
      return format(dictionary[key] ?? dictionaries.en[key] ?? key, params);
    },
    [lang, dictionaries],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
