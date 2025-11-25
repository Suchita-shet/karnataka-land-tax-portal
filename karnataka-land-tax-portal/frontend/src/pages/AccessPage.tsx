// src/pages/AccessPage.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const AccessPage: React.FC = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'survey' | 'aadhaar'>('survey');
  const [surveyNumber, setSurveyNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);

    if (mode === 'survey' && surveyNumber.trim() === '') {
      setError(
        language === 'en'
          ? 'Please enter a survey number.'
          : 'ಸರ್ವೇ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.'
      );
      return;
    }

    if (mode === 'aadhaar') {
      if (!/^\d{12}$/.test(aadhaarNumber)) {
        setError(
          language === 'en'
            ? 'Enter a valid 12-digit Aadhaar number.'
            : 'ಮಾನ್ಯವಾದ 12 ಅಂಕೆಯ ಆಧಾರ್ ಸಂಖ್ಯೆ ನಮೂದಿಸಿ.'
        );
        return;
      }
    }

    try {
      setLoading(true);

      let url: string;
      if (mode === 'survey') {
        url = `/api/land/by-survey/${encodeURIComponent(
          surveyNumber.trim()
        )}`;
      } else {
        url = `/api/land/by-aadhaar/${encodeURIComponent(
          aadhaarNumber.trim()
        )}`;
      }

      const response = await fetch(url);

      if (!response.ok) {
        setError(
          language === 'en' ? 'No records found.' : 'ದಾಖಲೆ ಕಂಡುಬಂದಿಲ್ಲ.'
        );
        return;
      }

      const data = await response.json();
      navigate('/dashboard', { state: data });
    } catch (err) {
      console.error('❌ Fetch error:', err);
      setError(
        language === 'en'
          ? 'Cannot connect to server. Please try again.'
          : 'ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-md p-6 space-y-5">
        <div className="space-y-1 text-center">
          <h2 className="text-xl font-bold">
            {language === 'en' ? 'Get Land Details' : 'ಭೂ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಿರಿ'}
          </h2>
          <p className="text-xs text-slate-500">
            {language === 'en'
              ? 'Use your survey number or Aadhaar number to fetch land records.'
              : 'ಸರ್ವೇ ಸಂಖ್ಯೆ ಅಥವಾ ಆಧಾರ್ ಸಂಖ್ಯೆಯನ್ನು ಬಳಸಿ ಭೂ ದಾಖಲೆಗಳನ್ನು ಪಡೆಯಿರಿ.'}
          </p>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 justify-center mt-2">
          <button
            onClick={() => setMode('survey')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border ${
              mode === 'survey'
                ? 'bg-green-700 text-white border-green-700'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {language === 'en'
              ? 'Search by Survey Number'
              : 'ಸರ್ವೇ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ'}
          </button>

          <button
            onClick={() => setMode('aadhaar')}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border ${
              mode === 'aadhaar'
                ? 'bg-green-700 text-white border-green-700'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            {language === 'en'
              ? 'Search by Aadhaar'
              : 'ಆಧಾರ್ ಸಂಖ್ಯೆಯಿಂದ ಹುಡುಕಿ'}
          </button>
        </div>

        {/* Form fields */}
        <div className="space-y-3 mt-2">
          {mode === 'survey' && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                {language === 'en'
                  ? 'Survey Number'
                  : 'ಸರ್ವೇ ಸಂಖ್ಯೆ'}
              </label>
              <input
                type="text"
                placeholder={
                  language === 'en'
                    ? 'e.g., SYN-102'
                    : 'ಉದಾ: SYN-102'
                }
                value={surveyNumber}
                onChange={(e) => setSurveyNumber(e.target.value)}
                className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          )}

          {mode === 'aadhaar' && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">
                {language === 'en'
                  ? 'Aadhaar Number'
                  : 'ಆಧಾರ್ ಸಂಖ್ಯೆ'}
              </label>
              <input
                type="text"
                placeholder={
                  language === 'en'
                    ? '12-digit Aadhaar number'
                    : '12 ಅಂಕೆಯ ಆಧಾರ್ ಸಂಖ್ಯೆ'
                }
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value)}
                maxLength={12}
                className="w-full border border-slate-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          )}
        </div>

        {error && (
          <p className="text-red-600 text-xs text-center whitespace-pre-line">
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-green-700 text-white py-3 rounded-full font-semibold text-lg disabled:opacity-70"
        >
          {loading
            ? language === 'en'
              ? 'Loading...'
              : 'ಲೋಡ್ ಆಗುತ್ತಿದೆ...'
            : language === 'en'
            ? 'Get Land Details'
            : 'ಮಾಹಿತಿ ಪಡೆಯಿರಿ'}
        </button>
      </div>
    </main>
  );
};

export default AccessPage;
