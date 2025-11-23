const database = require('../models/Database');
const EligibilityService = require('./EligibilityService');

// Service for coupon business logic
class CouponService {
  
  // Create a new coupon
  static createCoupon(couponData) {
    return database.createCoupon(couponData);
  }

  // Get all coupons
  static getAllCoupons() {
    return database.getAllCoupons();
  }

  // Find the best matching coupon for a user and cart
  static findBestCoupon(user, cart) {
    const allCoupons = database.getAllCoupons();
    const eligibleCoupons = [];

    // Step 1: Filter eligible coupons
    for (const coupon of allCoupons) {
      const currentUsage = database.getUserCouponUsage(user.userId, coupon.code);
      
      if (EligibilityService.isEligible(coupon, user, cart, currentUsage)) {
        const discount = this.calculateDiscount(coupon, cart);
        eligibleCoupons.push({
          coupon,
          discountAmount: discount
        });
      }
    }

    // Step 2: If no eligible coupons, return null
    if (eligibleCoupons.length === 0) {
      return null;
    }

    // Step 3: Sort by best discount
    eligibleCoupons.sort((a, b) => {
      // 1. Highest discount amount
      if (b.discountAmount !== a.discountAmount) {
        return b.discountAmount - a.discountAmount;
      }

      // 2. Earliest endDate (tie-breaker)
      const dateA = new Date(a.coupon.endDate);
      const dateB = new Date(b.coupon.endDate);
      if (dateA.getTime() !== dateB.getTime()) {
        return dateA.getTime() - dateB.getTime();
      }

      // 3. Lexicographically smaller code (tie-breaker)
      return a.coupon.code.localeCompare(b.coupon.code);
    });

    // Step 4: Return the best coupon
    const bestCoupon = eligibleCoupons[0];
    return {
      coupon: bestCoupon.coupon,
      discountAmount: bestCoupon.discountAmount,
      finalPrice: EligibilityService.calculateCartValue(cart) - bestCoupon.discountAmount
    };
  }

  // Calculate discount amount for a coupon
  static calculateDiscount(coupon, cart) {
    const cartValue = EligibilityService.calculateCartValue(cart);

    if (coupon.discountType === 'FLAT') {
      // Flat discount: cannot exceed cart value
      return Math.min(coupon.discountValue, cartValue);
    }

    if (coupon.discountType === 'PERCENT') {
      // Percentage discount
      let discount = (coupon.discountValue / 100) * cartValue;

      // Apply max discount cap if specified
      if (coupon.maxDiscountAmount !== null && coupon.maxDiscountAmount !== undefined) {
        discount = Math.min(discount, coupon.maxDiscountAmount);
      }

      // Cannot exceed cart value
      return Math.min(discount, cartValue);
    }

    return 0;
  }

  // Apply a coupon (increment usage tracking)
  static applyCoupon(userId, couponCode) {
    database.incrementUserCouponUsage(userId, couponCode);
  }
}

module.exports = CouponService;