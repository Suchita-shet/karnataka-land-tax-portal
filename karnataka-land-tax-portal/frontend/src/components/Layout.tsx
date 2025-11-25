// src/components/Layout.tsx
import React from 'react';
import { useLanguage } from '../context/LanguageContext';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 flex flex-col">
      {/* Top bar */}
      <header className="w-full border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-full bg-green-700 text-white flex items-center justify-center text-lg font-bold">
              ₹
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-slate-900">
                Karnataka Land Tax Portal
              </h1>
              <p className="text-xs text-slate-500">
                {language === 'en'
                  ? 'Land details and tax status for farmers'
                  : 'ರೈತರಿಗೆ ಭೂ ವಿವರಗಳು ಮತ್ತು ತೆರಿಗೆ ಸ್ಥಿತಿ'}
              </p>
            </div>
          </div>

          {/* Language toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                language === 'en'
                  ? 'bg-green-700 text-white border-green-700'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('kn')}
              className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                language === 'kn'
                  ? 'bg-green-700 text-white border-green-700'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 flex">
        <div className="max-w-5xl mx-auto flex-1 flex">{children}</div>
      </div>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 bg-white/80">
        <div className="max-w-5xl mx-auto px-4 py-2 text-[10px] sm:text-xs text-slate-500 text-center">
          {language === 'en'
            ? '© Karnataka Land Tax Portal'
            : '© ಕರ್ನಾಟಕ ಭೂ ತೆರಿಗೆ ಪೋರ್ಟಲ್'}
        </div>
      </footer>
    </div>
  );
};

export default Layout;
