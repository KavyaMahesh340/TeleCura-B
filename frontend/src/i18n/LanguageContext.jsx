import { createContext, useContext, useState } from 'react';
import translations from './translations';

const LanguageContext = createContext(null);

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'ta', label: 'Tamil',   flag: '🇮🇳', native: 'தமிழ்' },
  { code: 'hi', label: 'Hindi',   flag: '🇮🇳', native: 'हिंदी' },
];

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('telecura_lang') || 'en');

  const switchLanguage = (code) => {
    setLang(code);
    localStorage.setItem('telecura_lang', code);
  };

  const t = (key) => {
    const parts = key.split('.');
    let val = translations[lang];
    for (const p of parts) {
      val = val?.[p];
    }
    // Fallback to English
    if (val === undefined) {
      let fallback = translations['en'];
      for (const p of parts) fallback = fallback?.[p];
      return fallback ?? key;
    }
    return val;
  };

  return (
    <LanguageContext.Provider value={{ lang, switchLanguage, t, languages: LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
