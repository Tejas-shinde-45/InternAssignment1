// In-memory database for coupons and user usage tracking
class Database {
  constructor() {
    this.coupons = new Map(); // couponCode -> coupon object
    this.userCouponUsage = new Map(); // userId -> Map(couponCode -> usageCount)
    this.initializeSeedData();
  }

  initializeSeedData() {
    // Seed data with demo coupons
    const seedCoupons = [
      {
        code: "WELCOME100",
        description: "Welcome offer for new users",
        discountType: "FLAT",
        discountValue: 100,
        maxDiscountAmount: null,
        startDate: "2024-01-01T00:00:00Z",
        endDate: "2025-12-31T23:59:59Z",
        usageLimitPerUser: 1,
        eligibility: {
          allowedUserTiers: ["NEW"],
          firstOrderOnly: true,
          minCartValue: 500
        }
      },
      {
        code: "GOLD20",
        description: "20% off for Gold tier users",
        discountType: "PERCENT",
        discountValue: 20,
        maxDiscountAmount: 500,
        startDate: "2024-01-01T00:00:00Z",
        endDate: "2025-12-31T23:59:59Z",
        usageLimitPerUser: null,
        eligibility: {
          allowedUserTiers: ["GOLD"],
          minLifetimeSpend: 10000
        }
      },
      {
        code: "ELECTRONICS15",
        description: "15% off on electronics",
        discountType: "PERCENT",
        discountValue: 15,
        maxDiscountAmount: 1000,
        startDate: "2024-01-01T00:00:00Z",
        endDate: "2025-12-31T23:59:59Z",
        usageLimitPerUser: 3,
        eligibility: {
          applicableCategories: ["electronics"],
          minCartValue: 1000
        }
      },
      {
        code: "FASHION200",
        description: "₹200 off on fashion items",
        discountType: "FLAT",
        discountValue: 200,
        maxDiscountAmount: null,
        startDate: "2024-01-01T00:00:00Z",
        endDate: "2025-12-31T23:59:59Z",
        usageLimitPerUser: 2,
        eligibility: {
          applicableCategories: ["fashion"],
          minCartValue: 1000,
          minItemsCount: 2
        }
      },
      {
        code: "REGULAR10",
        description: "10% off for regular customers",
        discountType: "PERCENT",
        discountValue: 10,
        maxDiscountAmount: 300,
        startDate: "2024-01-01T00:00:00Z",
        endDate: "2025-12-31T23:59:59Z",
        usageLimitPerUser: null,
        eligibility: {
          allowedUserTiers: ["REGULAR", "GOLD"],
          minOrdersPlaced: 3
        }
      }
    ];

    seedCoupons.forEach(coupon => {
      this.coupons.set(coupon.code, coupon);
    });
  }

  // Coupon operations
  createCoupon(coupon) {
    if (this.coupons.has(coupon.code)) {
      throw new Error(`Coupon with code ${coupon.code} already exists`);
    }
    this.coupons.set(coupon.code, coupon);
    return coupon;
  }

  getAllCoupons() {
    return Array.from(this.coupons.values());
  }

  getCouponByCode(code) {
    return this.coupons.get(code);
  }

  // User coupon usage tracking
  getUserCouponUsage(userId, couponCode) {
    if (!this.userCouponUsage.has(userId)) {
      return 0;
    }
    const userUsage = this.userCouponUsage.get(userId);
    return userUsage.get(couponCode) || 0;
  }

  incrementUserCouponUsage(userId, couponCode) {
    if (!this.userCouponUsage.has(userId)) {
      this.userCouponUsage.set(userId, new Map());
    }
    const userUsage = this.userCouponUsage.get(userId);
    const currentUsage = userUsage.get(couponCode) || 0;
    userUsage.set(couponCode, currentUsage + 1);
  }
}

// Export singleton instance
module.exports = new Database();