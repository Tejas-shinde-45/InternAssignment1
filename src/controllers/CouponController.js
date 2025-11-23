const CouponService = require('../services/CouponService');
const Coupon = require('../models/Coupon');

// Controller to handle HTTP requests
class CouponController {
  
  // POST /api/coupons - Create a new coupon
  static createCoupon(req, res) {
    try {
      const couponData = Coupon.create(req.body);
      const createdCoupon = CouponService.createCoupon(couponData);
      
      res.status(201).json({
        success: true,
        message: 'Coupon created successfully',
        data: createdCoupon
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  }

  // GET /api/coupons - Get all coupons
  static getAllCoupons(req, res) {
    try {
      const coupons = CouponService.getAllCoupons();
      
      res.status(200).json({
        success: true,
        count: coupons.length,
        data: coupons
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // POST /api/coupons/best - Find the best coupon for user and cart
  static findBestCoupon(req, res) {
    try {
      const { user, cart } = req.body;

      // Validate input
      if (!user || !user.userId) {
        return res.status(400).json({
          success: false,
          message: 'User information is required'
        });
      }

      if (!cart || !cart.items || !Array.isArray(cart.items)) {
        return res.status(400).json({
          success: false,
          message: 'Cart information with items array is required'
        });
      }

      const bestCoupon = CouponService.findBestCoupon(user, cart);

      if (bestCoupon === null) {
        return res.status(200).json({
          success: true,
          message: 'No applicable coupon found',
          data: null
        });
      }

      res.status(200).json({
        success: true,
        message: 'Best coupon found',
        data: bestCoupon
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }

  // POST /api/coupons/apply - Apply a coupon (increment usage)
  static applyCoupon(req, res) {
    try {
      const { userId, couponCode } = req.body;

      if (!userId || !couponCode) {
        return res.status(400).json({
          success: false,
          message: 'userId and couponCode are required'
        });
      }

      CouponService.applyCoupon(userId, couponCode);

      res.status(200).json({
        success: true,
        message: 'Coupon applied successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
}

module.exports = CouponController;