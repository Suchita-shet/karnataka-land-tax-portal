// backend/routes/paymentRoutes.js
const express = require('express');
const db = require('../db');

const router = express.Router();

/**
 * POST /api/payments/mock-pay
 * Body: { landRecordId: number, amount: number, paymentMethod: string }
 *
 * Simulates a successful payment:
 *  - sets tax_due_amount = 0
 *  - updates last_payment_date = today (YYYY-MM-DD)
 *  - inserts a transaction record
 *  - returns a receipt object
 */
router.post('/mock-pay', (req, res) => {
  const { landRecordId, amount, paymentMethod } = req.body;

  if (!landRecordId || typeof amount !== 'number') {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'landRecordId and amount are required.',
    });
  }

  const method = paymentMethod || 'Unknown';
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

  // 1) Update land record (set due = 0, set last payment date)
  const updateQuery = `
    UPDATE land_records
    SET tax_due_amount = 0,
        last_payment_date = ?
    WHERE id = ?
  `;

  db.run(updateQuery, [today, landRecordId], function (err) {
    if (err) {
      console.error('❌ Error updating land record:', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Could not update land record after payment.',
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'No land record found for this ID.',
      });
    }

    // 2) Fetch updated record
    const selectQuery = `SELECT * FROM land_records WHERE id = ?`;

    db.get(selectQuery, [landRecordId], (err2, row) => {
      if (err2) {
        console.error('❌ Error fetching updated land record:', err2.message);
        return res.status(500).json({
          error: 'INTERNAL_ERROR',
          message: 'Payment done, but failed to fetch updated record.',
        });
      }

      if (!row) {
        return res.status(404).json({
          error: 'NOT_FOUND',
          message: 'Payment done, but land record not found.',
        });
      }

      // 3) Create realistic KLR-style receipt ID
      const paidAtIso = new Date().toISOString();
      const year = new Date().getFullYear();
      const surveyClean = row.survey_number.replace(/[^A-Za-z0-9]/g, '');
      const randomSeq = Math.floor(100000 + Math.random() * 900000); // 6-digit
      const receiptId = `KLR-${year}-${surveyClean}-${randomSeq}`;

      // 4) Insert into transactions table
      const insertTx = `
        INSERT INTO transactions
        (land_record_id, receipt_id, amount, payment_method, paid_at)
        VALUES (?, ?, ?, ?, ?)
      `;

      db.run(
        insertTx,
        [landRecordId, receiptId, amount, method, paidAtIso],
        (err3) => {
          if (err3) {
            console.error('❌ Error inserting transaction:', err3.message);
            // Continue even if transaction logging fails
          }

          // 5) Return receipt object to frontend
          const receipt = {
            receiptId,
            amountPaid: amount,
            paymentMethod: method,
            paidAt: paidAtIso,
            record: row,
          };

          return res.json(receipt);
        }
      );
    });
  });
});

/**
 * GET /api/payments/transactions/by-land/:landRecordId
 * Returns all transactions for a given land record, latest first.
 */
router.get('/transactions/by-land/:landRecordId', (req, res) => {
  const landRecordId = Number(req.params.landRecordId);

  if (!landRecordId) {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'Valid landRecordId is required.',
    });
  }

  const query = `
    SELECT id, land_record_id, receipt_id, amount, payment_method, paid_at
    FROM transactions
    WHERE land_record_id = ?
    ORDER BY datetime(paid_at) DESC
  `;

  db.all(query, [landRecordId], (err, rows) => {
    if (err) {
      console.error('❌ Error fetching transactions:', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Error fetching transactions.',
      });
    }

    return res.json(rows);
  });
});

module.exports = router;
