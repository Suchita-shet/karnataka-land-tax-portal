// src/context/LanguageContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import en from '../i18n/en.json';
import kn from '../i18n/kn.json';

type Language = 'en' | 'kn';
type TranslationKeys = keyof typeof en;

type LanguageContextValue = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKeys) => string;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

const translations = {
  en,
  kn,
};

const LOCAL_STORAGE_KEY = 'land-tax-language';

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY) as Language | null;
    if (saved === 'en' || saved === 'kn') {
      setLanguageState(saved);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(LOCAL_STORAGE_KEY, lang);
  };

  const t = (key: TranslationKeys) => {
    return translations[language][key] ?? key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
};
