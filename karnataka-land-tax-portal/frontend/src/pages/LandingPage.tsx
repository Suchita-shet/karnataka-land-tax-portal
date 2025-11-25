// src/pages/LandingPage.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const LandingPage: React.FC = () => {
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleSelectLanguage = (lang: 'en' | 'kn') => {
    setLanguage(lang);
    navigate('/access');
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-md border border-slate-100 px-6 py-8 space-y-5">
        
        <div className="space-y-3 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug">
            {language === 'en'
              ? 'Check your land details and tax status easily.'
              : 'ನಿಮ್ಮ ಭೂ ವಿವರಗಳು ಮತ್ತು ತೆರಿಗೆ ಸ್ಥಿತಿಯನ್ನು ಸುಲಭವಾಗಿ ಪರಿಶೀಲಿಸಿ.'}
          </h2>

          <p className="text-sm md:text-base text-slate-600">
            {language === 'en'
              ? 'Use your survey number or Aadhaar number to view land records and land tax dues.'
              : 'ನಿಮ್ಮ ಸರ್ವೇ ಸಂಖ್ಯೆ ಅಥವಾ ಆಧಾರ್ ಸಂಖ್ಯೆಯನ್ನು ಬಳಸಿ ಭೂ ದಾಖಲೆಗಳು ಮತ್ತು ಭೂ ತೆರಿಗೆ ಬಾಕಿಯನ್ನು ನೋಡಿ.'}
          </p>
        </div>

        <div className="mt-2 space-y-3">
          
          {/* ENGLISH BUTTON */}
          <button
            type="button"
            onClick={() => handleSelectLanguage('en')}
            className="w-full py-3 text-lg font-semibold rounded-full bg-green-700 text-white hover:bg-green-800 focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {language === 'kn' ? 'ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಮುಂದುವರಿಸಿ' : 'Continue in English'}
          </button>

          {/* KANNADA BUTTON */}
          <button
            type="button"
            onClick={() => handleSelectLanguage('kn')}
            className="w-full py-3 text-lg font-semibold rounded-full bg-yellow-400 text-slate-900 hover:bg-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            ಕನ್ನಡದಲ್ಲಿ ಮುಂದುವರಿಸಿ
          </button>
        </div>

      </div>
    </main>
  );
};

export default LandingPage;
