const express = require('express');
const couponRoutes = require('./routes/couponRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Coupon Management System',
    version: '1.0.0',
    endpoints: {
      createCoupon: 'POST /api/coupons',
      getAllCoupons: 'GET /api/coupons',
      findBestCoupon: 'POST /api/coupons/best',
      applyCoupon: 'POST /api/coupons/apply'
    }
  });
});

// API routes
app.use('/api', couponRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server is running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation available at http://localhost:${PORT}`);
});

module.exports = app;