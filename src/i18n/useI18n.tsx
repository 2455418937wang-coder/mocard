import React, { createContext, useContext, useState } from 'react';
import { Locale, TRANSLATIONS, Translations } from './translations';

interface I18nContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: Translations;
}

const I18nContext = createContext<I18nContextValue | null>(null);

function detectInitialLocale(): Locale {
  try {
    const saved = localStorage.getItem('mocard_locale_v1');
    if (saved === 'zh' || saved === 'en') return saved;
    const nav = navigator.language.toLowerCase();
    return nav.startsWith('zh') ? 'zh' : 'en';
  } catch {
    return 'zh';
  }
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    try {
      localStorage.setItem('mocard_locale_v1', loc);
    } catch {
      // Ignore
    }
  };

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: TRANSLATIONS[locale] }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider');
  }
  return ctx;
}
