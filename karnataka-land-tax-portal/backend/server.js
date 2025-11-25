// backend/server.js
const express = require('express');
const cors = require('cors');
const db = require('./db');
const landRoutes = require('./routes/landRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const reportRoutes = require('./routes/reportRoutes');



const app = express();
const PORT = 5000;

// Allow frontend (Vite) to call this backend
app.use(cors());


app.use(express.json());

// Land record routes
app.use('/api/land', landRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reports', reportRoutes);



// Simple test route to confirm backend is working
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend is running',
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Backend server running at http://localhost:${PORT}`);
});
