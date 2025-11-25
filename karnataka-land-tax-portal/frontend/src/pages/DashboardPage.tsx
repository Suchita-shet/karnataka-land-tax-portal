// src/pages/DashboardPage.tsx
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

type Transaction = {
  id: number;
  land_record_id: number;
  receipt_id: string;
  amount: number;
  payment_method: string;
  paid_at: string;
};

type LocationState = LandRecord | null;

const DashboardPage: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const record = (location.state as LocationState) || null;

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);

  // Redirect if direct access
  useEffect(() => {
    if (!record) {
      navigate('/access');
    }
  }, [record, navigate]);

  // Fetch transactions when record is available
  useEffect(() => {
    if (!record) return;

    const fetchTx = async () => {
      try {
        setTxLoading(true);
        setTxError(null);

        const res = await fetch(
          `/api/payments/transactions/by-land/${record.id}`
        );

        if (!res.ok) {
          setTxError(
            language === 'en'
              ? 'Could not load payment history.'
              : 'ಪಾವತಿ ಇತಿಹಾಸವನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ.'
          );
          return;
        }

        const data: Transaction[] = await res.json();
        setTransactions(data);
      } catch (err) {
        console.error('Fetch tx error:', err);
        setTxError(
          language === 'en'
            ? 'Could not load payment history.'
            : 'ಪಾವತಿ ಇತಿಹಾಸವನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ.'
        );
      } finally {
        setTxLoading(false);
      }
    };

    fetchTx();
  }, [record, language]);

  if (!record) return null;

  const hasDue = record.tax_due_amount > 0;

  const handlePayClick = () => {
    navigate('/payment', { state: record });
  };

  const handleDownloadReceipt = () => {
    const year = new Date().getFullYear();
    const surveyClean = record.survey_number.replace(/[^A-Za-z0-9]/g, '');
    const randomSeq = Math.floor(100000 + Math.random() * 900000);
    const fakeReceiptId = `KLR-${year}-${surveyClean}-${randomSeq}`;

    navigate('/receipt', {
      state: {
        receiptId: fakeReceiptId,
        amountPaid: 0,
        paidAt: record.last_payment_date || new Date().toISOString(),
        record,
        fromHistory: true,
      },
    });
  };

  const handleViewReport = () => {
    navigate('/report', { state: { landRecordId: record.id } });
  };

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-3xl space-y-5">
        {/* Page heading */}
        <div className="bg-white/80 rounded-2xl shadow-md border border-slate-100 px-4 py-3 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {language === 'en' ? 'Land Details' : 'ಭೂ ವಿವರಗಳು'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'View ownership, location and tax status for your land.'
                : 'ನಿಮ್ಮ ಭೂಮಿಯ ಮಾಲೀಕತ್ವ, ಸ್ಥಳ ಮತ್ತು ತೆರಿಗೆ ಸ್ಥಿತಿಯನ್ನು ನೋಡಿ.'}
            </p>
          </div>
          <div className="hidden sm:flex flex-col items-end text-xs text-slate-500">
            <span>
              {language === 'en' ? 'Survey No:' : 'ಸರ್ವೇ ಸಂಖ್ಯೆ:'}{' '}
              <span className="font-semibold text-slate-800">
                {record.survey_number}
              </span>
            </span>
            <span>
              {language === 'en' ? 'Village:' : 'ಗ್ರಾಮ:'}{' '}
              <span className="font-semibold text-slate-800">
                {record.village}
              </span>
            </span>
          </div>
        </div>

        {/* Two-column layout */}
        <div className="grid gap-4 md:grid-cols-2">
          {/* Owner & land card */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">
              {language === 'en' ? 'Owner & Land Summary' : 'ಮಾಲೀಕ ಮತ್ತು ಭೂ ಸಾರಾಂಶ'}
            </h3>

            <div className="space-y-1 text-sm">
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Owner:' : 'ಮಾಲೀಕ:'}
                </span>{' '}
                {record.owner_name}
              </p>
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Survey Number:' : 'ಸರ್ವೇ ಸಂಖ್ಯೆ:'}
                </span>{' '}
                <span className="font-mono text-slate-800">
                  {record.survey_number}
                </span>
              </p>
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Aadhaar:' : 'ಆಧಾರ್:'}
                </span>{' '}
                {record.aadhaar_number}
              </p>
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Total Area:' : 'ಒಟ್ಟು ವಿಸ್ತೀರ್ಣ:'}
                </span>{' '}
                {record.total_area_acres}{' '}
                {language === 'en' ? 'acres' : 'ಏಕರೆ'}
              </p>
            </div>
          </div>

          {/* Location card */}
          <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">
              {language === 'en' ? 'Location Details' : 'ಸ್ಥಳ ಮಾಹಿತಿ'}
            </h3>
            <div className="space-y-1 text-sm">
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Village:' : 'ಗ್ರಾಮ:'}
                </span>{' '}
                {record.village}
              </p>
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Hobli:' : 'ಹೊಬಳಿ:'}
                </span>{' '}
                {record.hobli}
              </p>
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'Taluk:' : 'ತಾಲೂಕು:'}
                </span>{' '}
                {record.taluk}
              </p>
              <p>
                <span className="font-semibold">
                  {language === 'en' ? 'District:' : 'ಜಿಲ್ಲೆ:'}
                </span>{' '}
                {record.district}
              </p>
            </div>
          </div>
        </div>

        {/* Tax status card */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-semibold text-slate-800">
              {language === 'en' ? 'Tax Status' : 'ಭೂ ತೆರಿಗೆ ಸ್ಥಿತಿ'}
            </h3>
            {!hasDue && (
              <span className="text-[11px] px-2 py-1 rounded-full bg-green-50 text-green-700 border border-green-100 font-semibold">
                {language === 'en' ? 'No Dues' : 'ಬಾಕಿ ಇಲ್ಲ'}
              </span>
            )}
          </div>

          {hasDue ? (
            <>
              <div className="flex items-center justify-between text-sm">
                <span>
                  {language === 'en' ? 'Amount Due:' : 'ಬಾಕಿ ಮೊತ್ತ:'}
                </span>
                <span className="text-xl font-extrabold text-red-600">
                  ₹ {record.tax_due_amount.toFixed(2)}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {language === 'en'
                  ? 'Please clear the dues to avoid penalties.'
                  : 'ದಂಡವನ್ನು ತಪ್ಪಿಸಲು ಬಾಕಿಯನ್ನು ಪಾವತಿಸಿ.'}
              </p>
              <button
                type="button"
                onClick={handlePayClick}
                className="w-full mt-2 bg-green-700 text-white py-3 rounded-full font-semibold text-sm sm:text-base"
              >
                {language === 'en'
                  ? 'Pay Tax Online'
                  : 'ತೆರಿಗೆ ಆನ್‌ಲೈನ್ ಪಾವತಿ'}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-green-700 font-semibold">
                {language === 'en'
                  ? 'No land tax is currently due for this survey number.'
                  : 'ಈ ಸರ್ವೇ ಸಂಖ್ಯೆಗೆ ಯಾವುದೇ ಭೂ ತೆರಿಗೆ ಬಾಕಿ ಇಲ್ಲ.'}
              </p>
              <p className="text-xs text-slate-500">
                {language === 'en'
                  ? `Last payment date: ${record.last_payment_date || 'N/A'}`
                  : `ಕೊನೆಯ ಪಾವತಿ ದಿನಾಂಕ: ${
                      record.last_payment_date || 'ಲಭ್ಯವಿಲ್ಲ'
                    }`}
              </p>
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="w-full mt-2 bg-slate-800 text-white py-3 rounded-full font-semibold text-sm"
              >
                {language === 'en'
                  ? 'Download last receipt'
                  : 'ಕೊನೆಯ ರಶೀದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'}
              </button>
            </>
          )}
        </div>

        {/* Annual report card */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4">
          <button
            type="button"
            onClick={handleViewReport}
            className="w-full bg-slate-900 text-white py-3 rounded-full font-semibold text-sm sm:text-base"
          >
            {language === 'en'
              ? 'View Annual Tax Report (PDF)'
              : 'ವಾರ್ಷಿಕ ತೆರಿಗೆ ವರದಿಯನ್ನು (PDF) ನೋಡಿ'}
          </button>
        </div>

        {/* Recent payments card */}
        <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <h3 className="text-sm font-semibold text-slate-800">
              {language === 'en'
                ? 'Recent Payments'
                : 'ಇತ್ತೀಚಿನ ಪಾವತಿಗಳು'}
            </h3>
          </div>

          {txLoading ? (
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Loading payment history...'
                : 'ಪಾವತಿ ಇತಿಹಾಸ ಲೋಡ್ ಆಗುತ್ತಿದೆ...'}
            </p>
          ) : txError ? (
            <p className="text-xs text-red-600">{txError}</p>
          ) : transactions.length === 0 ? (
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'No previous payments found for this land.'
                : 'ಈ ಭೂಮಿಗೆ ಯಾವುದೇ ಹಿಂದಿನ ಪಾವತಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.'}
            </p>
          ) : (
            <div className="space-y-2 text-xs sm:text-sm">
              {transactions.slice(0, 5).map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between border border-slate-100 rounded-lg px-3 py-2 bg-slate-50"
                >
                  <div className="space-y-[2px]">
                    <p className="font-semibold text-slate-800">
                      ₹ {tx.amount.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(tx.paid_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right space-y-[2px]">
                    <p className="text-[11px] uppercase text-slate-600">
                      {tx.payment_method}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {language === 'en' ? 'Receipt:' : 'ರಶೀದಿ:'}{' '}
                      {tx.receipt_id.length > 10
                        ? tx.receipt_id.slice(0, 10) + '...'
                        : tx.receipt_id}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default DashboardPage;
