// Coupon validation and schema
class Coupon {
  static validate(couponData) {
    const errors = [];

    // Required fields
    if (!couponData.code || typeof couponData.code !== 'string') {
      errors.push('code is required and must be a string');
    }

    if (!couponData.description || typeof couponData.description !== 'string') {
      errors.push('description is required and must be a string');
    }

    if (!['FLAT', 'PERCENT'].includes(couponData.discountType)) {
      errors.push('discountType must be either FLAT or PERCENT');
    }

    if (typeof couponData.discountValue !== 'number' || couponData.discountValue <= 0) {
      errors.push('discountValue must be a positive number');
    }

    // Date validation
    if (!couponData.startDate) {
      errors.push('startDate is required');
    }

    if (!couponData.endDate) {
      errors.push('endDate is required');
    }

    if (couponData.startDate && couponData.endDate) {
      const start = new Date(couponData.startDate);
      const end = new Date(couponData.endDate);
      
      if (isNaN(start.getTime())) {
        errors.push('startDate is invalid');
      }
      
      if (isNaN(end.getTime())) {
        errors.push('endDate is invalid');
      }

      if (start >= end) {
        errors.push('endDate must be after startDate');
      }
    }

    // Optional validations
    if (couponData.maxDiscountAmount !== null && 
        couponData.maxDiscountAmount !== undefined && 
        typeof couponData.maxDiscountAmount !== 'number') {
      errors.push('maxDiscountAmount must be a number or null');
    }

    if (couponData.usageLimitPerUser !== null && 
        couponData.usageLimitPerUser !== undefined && 
        typeof couponData.usageLimitPerUser !== 'number') {
      errors.push('usageLimitPerUser must be a number or null');
    }

    if (errors.length > 0) {
      throw new Error(`Validation failed: ${errors.join(', ')}`);
    }

    return true;
  }

  static create(couponData) {
    this.validate(couponData);

    return {
      code: couponData.code,
      description: couponData.description,
      discountType: couponData.discountType,
      discountValue: couponData.discountValue,
      maxDiscountAmount: couponData.maxDiscountAmount || null,
      startDate: couponData.startDate,
      endDate: couponData.endDate,
      usageLimitPerUser: couponData.usageLimitPerUser || null,
      eligibility: couponData.eligibility || {}
    };
  }
}

module.exports = Coupon;