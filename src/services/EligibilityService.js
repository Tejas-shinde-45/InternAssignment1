// Service to check if a coupon is eligible for a user and cart
class EligibilityService {
  
  // Main method to check if coupon is eligible
  static isEligible(coupon, user, cart, currentUsage) {
    // Check date validity
    if (!this.isDateValid(coupon)) {
      return false;
    }

    // Check usage limit
    if (!this.isUsageLimitValid(coupon, currentUsage)) {
      return false;
    }

    // Check user eligibility
    if (!this.checkUserEligibility(coupon.eligibility, user)) {
      return false;
    }

    // Check cart eligibility
    if (!this.checkCartEligibility(coupon.eligibility, cart, user)) {
      return false;
    }

    return true;
  }

  // Check if coupon is within valid date range
  static isDateValid(coupon) {
    const now = new Date();
    const start = new Date(coupon.startDate);
    const end = new Date(coupon.endDate);
    
    return now >= start && now <= end;
  }

  // Check if user hasn't exceeded usage limit
  static isUsageLimitValid(coupon, currentUsage) {
    if (coupon.usageLimitPerUser === null || coupon.usageLimitPerUser === undefined) {
      return true; // No limit
    }
    
    return currentUsage < coupon.usageLimitPerUser;
  }

  // Check all user-based eligibility criteria
  static checkUserEligibility(eligibility, user) {
    if (!eligibility) return true;

    // Check allowedUserTiers
    if (eligibility.allowedUserTiers && eligibility.allowedUserTiers.length > 0) {
      if (!eligibility.allowedUserTiers.includes(user.userTier)) {
        return false;
      }
    }

    // Check minLifetimeSpend
    if (eligibility.minLifetimeSpend !== undefined && eligibility.minLifetimeSpend !== null) {
      if (user.lifetimeSpend < eligibility.minLifetimeSpend) {
        return false;
      }
    }

    // Check minOrdersPlaced
    if (eligibility.minOrdersPlaced !== undefined && eligibility.minOrdersPlaced !== null) {
      if (user.ordersPlaced < eligibility.minOrdersPlaced) {
        return false;
      }
    }

    // Check firstOrderOnly
    if (eligibility.firstOrderOnly === true) {
      if (user.ordersPlaced !== 0) {
        return false;
      }
    }

    // Check allowedCountries
    if (eligibility.allowedCountries && eligibility.allowedCountries.length > 0) {
      if (!eligibility.allowedCountries.includes(user.country)) {
        return false;
      }
    }

    return true;
  }

  // Check all cart-based eligibility criteria
  static checkCartEligibility(eligibility, cart, user) {
    if (!eligibility) return true;

    const cartValue = this.calculateCartValue(cart);
    const cartCategories = this.getCartCategories(cart);
    const totalItems = this.getTotalItemCount(cart);

    // Check minCartValue
    if (eligibility.minCartValue !== undefined && eligibility.minCartValue !== null) {
      if (cartValue < eligibility.minCartValue) {
        return false;
      }
    }

    // Check applicableCategories (at least one item must be from these categories)
    if (eligibility.applicableCategories && eligibility.applicableCategories.length > 0) {
      const hasApplicableCategory = eligibility.applicableCategories.some(
        category => cartCategories.has(category)
      );
      if (!hasApplicableCategory) {
        return false;
      }
    }

    // Check excludedCategories (no item should be from these categories)
    if (eligibility.excludedCategories && eligibility.excludedCategories.length > 0) {
      const hasExcludedCategory = eligibility.excludedCategories.some(
        category => cartCategories.has(category)
      );
      if (hasExcludedCategory) {
        return false;
      }
    }

    // Check minItemsCount
    if (eligibility.minItemsCount !== undefined && eligibility.minItemsCount !== null) {
      if (totalItems < eligibility.minItemsCount) {
        return false;
      }
    }

    return true;
  }

  // Helper: Calculate total cart value
  static calculateCartValue(cart) {
    if (!cart.items || cart.items.length === 0) return 0;
    
    return cart.items.reduce((total, item) => {
      return total + (item.unitPrice * item.quantity);
    }, 0);
  }

  // Helper: Get all unique categories in cart
  static getCartCategories(cart) {
    if (!cart.items || cart.items.length === 0) return new Set();
    
    return new Set(cart.items.map(item => item.category));
  }

  // Helper: Get total item count (sum of quantities)
  static getTotalItemCount(cart) {
    if (!cart.items || cart.items.length === 0) return 0;
    
    return cart.items.reduce((total, item) => total + item.quantity, 0);
  }
}

module.exports = EligibilityService;