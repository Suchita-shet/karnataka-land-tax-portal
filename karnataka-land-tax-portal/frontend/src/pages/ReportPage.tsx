// src/pages/ReportPage.tsx
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import jsPDF from 'jspdf';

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

type ReportSummary = {
  year: string;
  landRecord: LandRecord;
  totalPaid: number;
  payments: {
    id: number;
    land_record_id: number;
    receipt_id: string;
    amount: number;
    payment_method: string;
    paid_at: string;
  }[];
};

type LocationState = {
  landRecordId: number;
} | null;

const ReportPage: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const state = (location.state as LocationState) || null;
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const landRecordId = state?.landRecordId;

  // Redirect if we don't know which land to report on
  useEffect(() => {
    if (!landRecordId) {
      navigate('/access');
    }
  }, [landRecordId, navigate]);

  useEffect(() => {
    if (!landRecordId) return;

    const fetchSummary = async () => {
      try {
        setLoading(true);
        setError(null);

        const currentYear = new Date().getFullYear();
        const res = await fetch(
          `/api/reports/summary/${landRecordId}?year=${currentYear}`
        );

        if (!res.ok) {
          setError(
            language === 'en'
              ? 'Could not load report.'
              : 'ವರದಿಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ.'
          );
          return;
        }

        const data: ReportSummary = await res.json();
        setSummary(data);
      } catch (err) {
        console.error('Report fetch error:', err);
        setError(
          language === 'en'
            ? 'Could not load report.'
            : 'ವರದಿಯನ್ನು ಲೋಡ್ ಮಾಡಲಾಗಲಿಲ್ಲ.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [landRecordId, language]);

  const handleDownloadPdf = () => {
    if (!summary) return;

    const { landRecord, year, totalPaid, payments } = summary;

    const doc = new jsPDF();

    // Title
    doc.setFontSize(14);
    doc.text(
      language === 'en'
        ? 'Karnataka Land Tax Annual Report'
        : 'ಕರ್ನಾಟಕ ಭೂ ತೆರಿಗೆ ವಾರ್ಷಿಕ ವರದಿ',
      10,
      15
    );

    doc.setFontSize(11);
    doc.text(
      language === 'en'
        ? `Year: ${year}`
        : `ವರ್ಷ: ${year}`,
      10,
      25
    );

    // Land details
    let y = 35;
    doc.setFontSize(11);
    doc.text(
      language === 'en' ? 'Land Details' : 'ಭೂ ವಿವರಗಳು',
      10,
      y
    );
    y += 6;

    doc.setFontSize(10);
    doc.text(
      `${language === 'en' ? 'Owner' : 'ಮಾಲೀಕ'}: ${landRecord.owner_name}`,
      10,
      y
    );
    y += 5;
    doc.text(
      `${language === 'en' ? 'Survey No' : 'ಸರ್ವೇ ಸಂಖ್ಯೆ'}: ${
        landRecord.survey_number
      }`,
      10,
      y
    );
    y += 5;
    doc.text(
      `${language === 'en' ? 'Village' : 'ಗ್ರಾಮ'}: ${landRecord.village}`,
      10,
      y
    );
    y += 5;
    doc.text(
      `${language === 'en' ? 'Taluk' : 'ತಾಲೂಕು'}: ${landRecord.taluk}`,
      10,
      y
    );
    y += 5;
    doc.text(
      `${language === 'en' ? 'District' : 'ಜಿಲ್ಲೆ'}: ${
        landRecord.district
      }`,
      10,
      y
    );
    y += 8;

    // Summary section
    doc.setFontSize(11);
    doc.text(
      language === 'en' ? 'Summary' : 'ಸಾರಾಂಶ',
      10,
      y
    );
    y += 6;

    doc.setFontSize(10);
    doc.text(
      language === 'en'
        ? `Total tax paid in ${year}: ₹ ${totalPaid.toFixed(2)}`
        : `${year}ರಲ್ಲಿ ಪಾವತಿಸಿದ ಒಟ್ಟು ತೆರಿಗೆ: ₹ ${totalPaid.toFixed(2)}`,
      10,
      y
    );
    y += 8;

    // Payments table (simple)
    doc.setFontSize(11);
    doc.text(
      language === 'en'
        ? 'Payments'
        : 'ಪಾವತಿಗಳು',
      10,
      y
    );
    y += 6;

    doc.setFontSize(9);

    if (payments.length === 0) {
      doc.text(
        language === 'en'
          ? 'No payments found for this year.'
          : 'ಈ ವರ್ಷದ ಯಾವುದೇ ಪಾವತಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
        10,
        y
      );
    } else {
      // Table header
      doc.text(
        language === 'en' ? 'Date & Time' : 'ದಿನಾಂಕ ಮತ್ತು ಸಮಯ',
        10,
        y
      );
      doc.text(
        language === 'en' ? 'Amount (₹)' : 'ಮೊತ್ತ (₹)',
        80,
        y
      );
      doc.text(
        language === 'en' ? 'Method' : 'ವಿಧಾನ',
        130,
        y
      );
      y += 5;

      payments.forEach((p) => {
        if (y > 280) {
          doc.addPage();
          y = 20;
        }
        const dateStr = new Date(p.paid_at).toLocaleString();
        doc.text(dateStr, 10, y);
        doc.text(p.amount.toFixed(2), 80, y);
        doc.text(p.payment_method.toUpperCase(), 130, y);
        y += 5;
      });
    }

    const fileName =
      language === 'en'
        ? `LandTaxReport_${landRecord.survey_number}_${summary.year}.pdf`
        : `ಭೂತೆರಿಗೆವರದಿ_${landRecord.survey_number}_${summary.year}.pdf`;

    doc.save(fileName);
  };

  if (!landRecordId) return null;

  return (
    <main className="flex-1 flex items-center justify-center px-4 py-6">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-md border border-slate-100 p-5 space-y-4">
        <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {language === 'en'
                ? 'Annual Tax Report'
                : 'ವಾರ್ಷಿಕ ತೆರಿಗೆ ವರದಿ'}
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'en'
                ? 'Summary of land tax payments for the current year.'
                : 'ಈ ವರ್ಷದ ಭೂ ತೆರಿಗೆ ಪಾವತಿಗಳ ಸಾರಾಂಶ.'}
            </p>
          </div>
        </div>

        {loading && (
          <p className="text-xs text-slate-500">
            {language === 'en'
              ? 'Loading report...'
              : 'ವರದಿ ಲೋಡ್ ಆಗುತ್ತಿದೆ...'}
          </p>
        )}

        {error && (
          <p className="text-xs text-red-600">{error}</p>
        )}

        {summary && (
          <>
            {/* Land details */}
            <div className="grid gap-3 md:grid-cols-2">
              <div className="border rounded-xl p-3 bg-slate-50 space-y-1 text-sm">
                <p className="font-semibold text-slate-800">
                  {language === 'en'
                    ? 'Land Details'
                    : 'ಭೂ ವಿವರಗಳು'}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en' ? 'Owner:' : 'ಮಾಲೀಕ:'}
                  </span>{' '}
                  {summary.landRecord.owner_name}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en'
                      ? 'Survey Number:'
                      : 'ಸರ್ವೇ ಸಂಖ್ಯೆ:'}
                  </span>{' '}
                  {summary.landRecord.survey_number}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en'
                      ? 'Village:'
                      : 'ಗ್ರಾಮ:'}
                  </span>{' '}
                  {summary.landRecord.village}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en'
                      ? 'Taluk:'
                      : 'ತಾಲೂಕು:'}
                  </span>{' '}
                  {summary.landRecord.taluk}
                </p>
              </div>

              <div className="border rounded-xl p-3 bg-slate-50 space-y-1 text-sm">
                <p className="font-semibold text-slate-800">
                  {language === 'en'
                    ? 'Summary'
                    : 'ಸಾರಾಂಶ'}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en'
                      ? 'Year:'
                      : 'ವರ್ಷ:'}
                  </span>{' '}
                  {summary.year}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en'
                      ? 'Total tax paid:'
                      : 'ಒಟ್ಟು ಪಾವತಿಸಿದ ತೆರಿಗೆ:'}
                  </span>{' '}
                  ₹ {summary.totalPaid.toFixed(2)}
                </p>
                <p>
                  <span className="font-semibold">
                    {language === 'en'
                      ? 'Number of payments:'
                      : 'ಪಾವತಿಗಳ ಸಂಖ್ಯೆ:'}
                  </span>{' '}
                  {summary.payments.length}
                </p>
              </div>
            </div>

            {/* Payments list */}
            <div className="border rounded-xl p-3 bg-white space-y-2">
              <p className="text-sm font-semibold text-slate-800 border-b border-slate-100 pb-2">
                {language === 'en'
                  ? 'Payments in this year'
                  : 'ಈ ವರ್ಷದ ಪಾವತಿಗಳು'}
              </p>

              {summary.payments.length === 0 ? (
                <p className="text-xs text-slate-500">
                  {language === 'en'
                    ? 'No payments found for this year.'
                    : 'ಈ ವರ್ಷದ ಯಾವುದೇ ಪಾವತಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ.'}
                </p>
              ) : (
                <div className="space-y-2 text-xs sm:text-sm">
                  {summary.payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between border border-slate-100 rounded-lg px-3 py-2 bg-slate-50"
                    >
                      <div className="space-y-[2px]">
                        <p className="font-semibold text-slate-800">
                          ₹ {p.amount.toFixed(2)}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {new Date(p.paid_at).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right space-y-[2px]">
                        <p className="text-[11px] uppercase text-slate-600">
                          {p.payment_method}
                        </p>
                        <p className="text-[10px] text-slate-400">
                          {language === 'en' ? 'Receipt:' : 'ರಶೀದಿ:'}{' '}
                          {p.receipt_id.length > 10
                            ? p.receipt_id.slice(0, 10) + '...'
                            : p.receipt_id}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleDownloadPdf}
              className="w-full bg-green-700 text-white py-3 rounded-full font-semibold text-base"
            >
              {language === 'en'
                ? 'Download Annual Report (PDF)'
                : 'ವಾರ್ಷಿಕ ವರದಿ (PDF) ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ'}
            </button>
          </>
        )}
      </div>
    </main>
  );
};

export default ReportPage;
