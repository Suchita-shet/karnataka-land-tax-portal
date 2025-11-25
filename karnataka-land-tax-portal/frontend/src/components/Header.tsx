// src/components/Header.tsx
import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const Header: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();

  return (
    <header className="w-full bg-green-800 text-white py-3 px-4 flex items-center justify-between">
      <h1 className="text-lg font-semibold">
        {t('appTitle')}
      </h1>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLanguage('en')}
          className={`px-3 py-1 rounded-full text-sm font-medium border ${
            language === 'en'
              ? 'bg-white text-green-800 border-white'
              : 'bg-green-700 border-green-600'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLanguage('kn')}
          className={`px-3 py-1 rounded-full text-sm font-medium border ${
            language === 'kn'
              ? 'bg-white text-green-800 border-white'
              : 'bg-green-700 border-green-600'
          }`}
        >
          ಕನ್ನಡ
        </button>
      </div>
    </header>
  );
};

export default Header;
