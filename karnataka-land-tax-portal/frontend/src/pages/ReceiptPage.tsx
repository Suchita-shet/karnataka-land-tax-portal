// src/pages/ReceiptPage.tsx
import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

const ReceiptPage: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const receipt = location.state as any;

  // If user opens /receipt without data, send back
  useEffect(() => {
    if (!receipt || !receipt.record) {
      navigate('/access');
    }
  }, [receipt, navigate]);

  if (!receipt || !receipt.record) return null;

  const record = receipt.record;

  // Use provided receiptId (from backend) OR generate realistic one
  const receiptId =
    receipt.receiptId ??
    (() => {
      const year = new Date().getFullYear();
      const surveyClean = record.survey_number.replace(/[^A-Za-z0-9]/g, '');
      const randomSeq = Math.floor(100000 + Math.random() * 900000);
      return `KLR-${year}-${surveyClean}-${randomSeq}`;
    })();

  const amountPaid =
    typeof receipt.amountPaid === 'number' ? receipt.amountPaid : 0;

  const paidAt =
    receipt.paidAt ??
    record.last_payment_date ??
    new Date().toISOString();

  const paymentMethod: string =
    typeof receipt.paymentMethod === 'string'
      ? receipt.paymentMethod
      : 'Unknown';

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-md border border-slate-200 p-5 space-y-4 print:shadow-none print:border-black">
        {/* Header */}
        <div className="border-b border-slate-200 pb-2 text-center">
          <h2 className="text-xl font-bold text-slate-900">
            {language === 'en' ? 'Payment Receipt' : 'ಪಾವತಿ ರಶೀದಿ'}
          </h2>
          <p className="text-[11px] text-slate-500">
            {language === 'en'
              ? 'Karnataka Land Tax Portal'
              : 'ಕರ್ನಾಟಕ ಭೂ ತೆರಿಗೆ ಪೋರ್ಟಲ್'}
          </p>
        </div>

        {/* Receipt info */}
        <div className="border rounded-xl p-4 bg-slate-50 space-y-2 text-sm">
          <p>
            <strong>
              {language === 'en' ? 'Receipt ID:' : 'ರಶೀದಿ ಸಂಖ್ಯೆ:'}
            </strong>{' '}
            {receiptId}
          </p>

          <p>
            <strong>
              {language === 'en' ? 'Payment Date:' : 'ಪಾವತಿ ದಿನಾಂಕ:'}
            </strong>{' '}
            {new Date(paidAt).toLocaleString()}
          </p>

          <p>
            <strong>
              {language === 'en' ? 'Payment Method:' : 'ಪಾವತಿ ವಿಧಾನ:'}
            </strong>{' '}
            {paymentMethod.toUpperCase()}
          </p>
        </div>

        {/* Owner + land */}
        <div className="border rounded-xl p-4 bg-white space-y-1 text-sm">
          <p>
            <strong>{language === 'en' ? 'Owner:' : 'ಮಾಲೀಕ:'}</strong>{' '}
            {record.owner_name}
          </p>
          <p>
            <strong>
              {language === 'en' ? 'Survey Number:' : 'ಸರ್ವೇ ಸಂಖ್ಯೆ:'}
            </strong>{' '}
            {record.survey_number}
          </p>
          <p>
            <strong>{language === 'en' ? 'Village:' : 'ಗ್ರಾಮ:'}</strong>{' '}
            {record.village}
          </p>
          <p>
            <strong>{language === 'en' ? 'Hobli:' : 'ಹೊಬಳಿ:'}</strong>{' '}
            {record.hobli}
          </p>
          <p>
            <strong>{language === 'en' ? 'Taluk:' : 'ತಾಲೂಕು:'}</strong>{' '}
            {record.taluk}
          </p>
          <p>
            <strong>{language === 'en' ? 'District:' : 'ಜಿಲ್ಲೆ:'}</strong>{' '}
            {record.district}
          </p>
        </div>

        {/* Amount */}
        <div className="border rounded-xl p-4 bg-slate-50 flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-800">
            {language === 'en' ? 'Amount Paid:' : 'ಪಾವತಿಸಿದ ಮೊತ್ತ:'}
          </span>
          <span className="text-xl font-extrabold text-green-700">
            ₹ {amountPaid.toFixed(2)}
          </span>
        </div>

        <button
          className="w-full bg-green-700 text-white py-3 rounded-full font-semibold text-base print:hidden"
          onClick={handlePrint}
        >
          {language === 'en'
            ? 'Download / Print Receipt'
            : 'ರಶೀದಿ ಡೌನ್‌ಲೋಡ್ / ಮುದ್ರಿಸಿ'}
        </button>
      </div>
    </main>
  );
};

export default ReceiptPage;
