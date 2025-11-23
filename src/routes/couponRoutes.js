const express = require('express');
const CouponController = require('../controllers/CouponController');

const router = express.Router();

// Create a new coupon
router.post('/coupons', CouponController.createCoupon);

// Get all coupons (for debugging/testing)
router.get('/coupons', CouponController.getAllCoupons);

// Find best coupon for user and cart
router.post('/coupons/best', CouponController.findBestCoupon);

// Apply a coupon (increment usage tracking)
router.post('/coupons/apply', CouponController.applyCoupon);

module.exports = router;