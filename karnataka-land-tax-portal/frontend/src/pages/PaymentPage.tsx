// src/pages/PaymentPage.tsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

type LandRecord = {
  id: number;
  owner_name: string;
  survey_number: string;
  aadhaar_number: string;
  village: string;
  hobli: string;
  taluk: string;
  district: string;
  total_area_acres: number;
  tax_due_amount: number;
  last_payment_date: string | null;
};

type LocationState = LandRecord | null;

type PaymentMethod = 'upi' | 'card' | 'netbanking';

const PaymentPage: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const record = (location.state as LocationState) || null;

  const [method, setMethod] = useState<PaymentMethod>('upi');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!record) {
      navigate('/access');
    }
  }, [record, navigate]);

  if (!record) return null;

  const amount = record.tax_due_amount;

  const handlePayNow = async () => {
    setError(null);

    if (amount <= 0) {
      setError(
        language === 'en'
          ? 'No tax is due for this land.'
          : 'ಈ ಭೂಮಿಗೆ ಯಾವುದೇ ತೆರಿಗೆ ಬಾಕಿ ಇಲ್ಲ.'
      );
      return;
    }

    try {
      setLoading(true);

      const res = await fetch('/api/payments/mock-pay', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          landRecordId: record.id,
          amount: amount,
          paymentMethod: method,
        }),
      });

      if (!res.ok) {
        setError(
          language === 'en'
            ? 'Payment failed. Please try again.'
            : 'ಪಾವತಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.'
        );
        return;
      }

      const receipt = await res.json();
      navigate('/receipt', { state: receipt });
    } catch (err) {
      console.error('Payment error:', err);
      setError(
        language === 'en'
          ? 'Unable to connect to payment service.'
          : 'ಪಾವತಿ ಸೇವೆಗೆ ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಿಲ್ಲ.'
      );
    } finally {
      setLoading(false);
    }
  };

  const methodLabel = (m: PaymentMethod) => {
    if (language === 'en') {
      if (m === 'upi') return 'UPI';
      if (m === 'card') return 'Debit / Credit Card';
      return 'Net Banking';
    } else {
      if (m === 'upi') return 'ಯುಪಿಐ';
      if (m === 'card') return 'ಡೆಬಿಟ್ / ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್';
      return 'ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್';
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-md border border-slate-100 p-5 space-y-5">
        {/* Heading */}
        <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {language === 'en' ? 'Payment' : 'ಪಾವತಿ'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Confirm amount and choose a payment method.'
                : 'ಮೊತ್ತವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಪಾವತಿ ವಿಧಾನ ಆಯ್ಕೆಮಾಡಿ.'}
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {language === 'en' ? 'Survey No:' : 'ಸರ್ವೇ ಸಂಖ್ಯೆ:'}{' '}
            <span className="font-semibold text-slate-800">
              {record.survey_number}
            </span>
          </span>
        </div>

        {/* Summary */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="border rounded-xl p-3 bg-slate-50 space-y-1 text-sm">
            <p className="font-semibold text-slate-800">
              {language === 'en' ? 'Owner Details' : 'ಮಾಲೀಕ ವಿವರಗಳು'}
            </p>
            <p>
              <span className="font-semibold">
                {language === 'en' ? 'Owner:' : 'ಮಾಲೀಕ:'}
              </span>{' '}
              {record.owner_name}
            </p>
            <p>
              <span className="font-semibold">
                {language === 'en' ? 'Village:' : 'ಗ್ರಾಮ:'}
              </span>{' '}
              {record.village}
            </p>
          </div>

          <div className="border rounded-xl p-3 bg-slate-50 space-y-1 text-sm">
            <p className="font-semibold text-slate-800">
              {language === 'en' ? 'Payment Summary' : 'ಪಾವತಿ ಸಾರಾಂಶ'}
            </p>
            <p className="flex justify-between items-center">
              <span>
                {language === 'en'
                  ? 'Amount to pay:'
                  : 'ಪಾವತಿಸಬೇಕಾದ ಮೊತ್ತ:'}
              </span>
              <span className="text-xl font-extrabold text-green-700">
                ₹ {amount.toFixed(2)}
              </span>
            </p>
          </div>
        </div>

        {/* Payment method selection */}
        <div className="border rounded-2xl p-3 bg-slate-50 space-y-3">
          <p className="text-sm font-semibold text-slate-800">
            {language === 'en'
              ? 'Select payment method'
              : 'ಪಾವತಿ ವಿಧಾನವನ್ನು ಆಯ್ಕೆಮಾಡಿ'}
          </p>

          <div className="grid gap-2 sm:grid-cols-3 text-xs sm:text-sm">
            {(['upi', 'card', 'netbanking'] as PaymentMethod[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`border rounded-xl px-3 py-2 flex flex-col items-start gap-1 text-left ${
                  method === m
                    ? 'border-green-700 bg-white shadow-sm'
                    : 'border-slate-300 bg-white/70'
                }`}
              >
                <span className="font-semibold text-slate-800">
                  {methodLabel(m)}
                </span>
                {language === 'en' ? (
                  <span className="text-[11px] text-slate-500">
                    {m === 'upi'
                      ? 'Apps like GPay, PhonePe'
                      : m === 'card'
                      ? 'Debit / credit cards'
                      : 'Internet banking'}
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">
                    {m === 'upi'
                      ? 'ಜಿಪೇ, ಫೋನ್‌ಪೇ ಮುಂತಾದವು'
                      : m === 'card'
                      ? 'ಡೆಬಿಟ್ / ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್'
                      : 'ಇಂಟರ್ನೆಟ್ ಬ್ಯಾಂಕಿಂಗ್'}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-red-600 text-xs text-center whitespace-pre-line">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handlePayNow}
          disabled={loading}
          className="w-full bg-green-700 text-white py-3 rounded-full font-semibold text-base disabled:opacity-70"
        >
          {loading
            ? language === 'en'
              ? 'Processing...'
              : 'ಸಂಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ...'
            : language === 'en'
            ? 'Pay Now'
            : 'ಈಗ ಪಾವತಿಸಿ'}
        </button>
      </div>
    </main>
  );
};

export default PaymentPage;
