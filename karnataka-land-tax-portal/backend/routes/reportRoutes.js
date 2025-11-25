// backend/routes/reportRoutes.js
const express = require('express');
const db = require('../db');

const router = express.Router();

/**
 * GET /api/reports/summary/:landRecordId?year=YYYY
 *
 * Returns summary for a given land record:
 *  - landRecord details
 *  - year
 *  - totalPaid in that year
 *  - all transactions of that year (latest first)
 */
router.get('/summary/:landRecordId', (req, res) => {
  const landRecordId = Number(req.params.landRecordId);
  const yearParam = req.query.year;
  const year =
    typeof yearParam === 'string' && /^\d{4}$/.test(yearParam)
      ? yearParam
      : String(new Date().getFullYear());

  if (!landRecordId) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Valid landRecordId is required.',
    });
  }

  // 1) Fetch the land record
  const landQuery = `SELECT * FROM land_records WHERE id = ?`;
  db.get(landQuery, [landRecordId], (err, landRow) => {
    if (err) {
      console.error('❌ Error fetching land record for report:', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Error fetching land record for report.',
      });
    }

    if (!landRow) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'Land record not found.',
      });
    }

    // 2) Fetch transactions for that year
    const txQuery = `
      SELECT id, land_record_id, receipt_id, amount, payment_method, paid_at
      FROM transactions
      WHERE land_record_id = ?
        AND strftime('%Y', paid_at) = ?
      ORDER BY datetime(paid_at) DESC
    `;

    db.all(txQuery, [landRecordId, year], (err2, txRows) => {
      if (err2) {
        console.error('❌ Error fetching transactions for report:', err2.message);
        return res.status(500).json({
          error: 'INTERNAL_ERROR',
          message: 'Error fetching transactions for report.',
        });
      }

      // 3) Compute totalPaid
      const totalPaid = txRows.reduce((sum, tx) => sum + (tx.amount || 0), 0);

      const summary = {
        year,
        landRecord: landRow,
        totalPaid,
        payments: txRows,
      };

      return res.json(summary);
    });
  });
});

module.exports = router;
