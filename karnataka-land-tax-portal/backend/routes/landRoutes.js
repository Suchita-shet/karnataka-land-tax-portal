// backend/routes/landRoutes.js
const express = require('express');
const db = require('../db');

const router = express.Router();

/**
 * GET /api/land/by-survey/:surveyNumber
 * Lookup land record by survey number (case-insensitive, trimmed).
 */
router.get('/by-survey/:surveyNumber', (req, res) => {
  const { surveyNumber } = req.params;

  const query = `
    SELECT *
    FROM land_records
    WHERE LOWER(TRIM(survey_number)) = LOWER(TRIM(?))
  `;

  db.get(query, [surveyNumber], (err, row) => {
    if (err) {
      console.error('❌ DB error (by-survey):', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Something went wrong while fetching land details.',
      });
    }

    if (!row) {
      console.warn('ℹ️ No record for survey_number =', surveyNumber);
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'No land record found for this survey number.',
      });
    }

    return res.json(row);
  });
});

/**
 * GET /api/land/by-aadhaar/:aadhaarNumber
 * Lookup land record by Aadhaar number (trimmed).
 */
router.get('/by-aadhaar/:aadhaarNumber', (req, res) => {
  const { aadhaarNumber } = req.params;

  const query = `
    SELECT *
    FROM land_records
    WHERE TRIM(aadhaar_number) = TRIM(?)
  `;

  db.get(query, [aadhaarNumber], (err, row) => {
    if (err) {
      console.error('❌ DB error (by-aadhaar):', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Something went wrong while fetching land details.',
      });
    }

    if (!row) {
      console.warn('ℹ️ No record for aadhaar_number =', aadhaarNumber);
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'No land record found for this Aadhaar number.',
      });
    }

    return res.json(row);
  });
});

/**
 * DEBUG: GET /api/land/all
 * List all land records (for testing only).
 */
router.get('/all', (req, res) => {
  db.all('SELECT * FROM land_records', [], (err, rows) => {
    if (err) {
      console.error('❌ DB error (all):', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Error fetching land records.',
      });
    }

    return res.json(rows);
  });
});

/**
 * DEBUG: POST /api/land/debug/set-due
 * Body: { surveyNumber, amount }
 * Sets tax_due_amount = amount for testing payment flow.
 */
router.post('/debug/set-due', (req, res) => {
  const { surveyNumber, amount } = req.body;

  if (!surveyNumber || typeof amount !== 'number') {
    return res.status(400).json({
      error: 'BAD_REQUEST',
      message: 'surveyNumber and amount are required.',
    });
  }

  const query = `
    UPDATE land_records
    SET tax_due_amount = ?, last_payment_date = NULL
    WHERE LOWER(TRIM(survey_number)) = LOWER(TRIM(?))
  `;

  db.run(query, [amount, surveyNumber], function (err) {
    if (err) {
      console.error('❌ Error setting due amount:', err.message);
      return res.status(500).json({
        error: 'INTERNAL_ERROR',
        message: 'Could not set due amount.',
      });
    }

    if (this.changes === 0) {
      return res.status(404).json({
        error: 'NOT_FOUND',
        message: 'No land record found for this survey number.',
      });
    }

    return res.json({
      ok: true,
      surveyNumber,
      amount,
    });
  });
});

module.exports = router;
