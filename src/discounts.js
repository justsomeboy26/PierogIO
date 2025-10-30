/**
 * Calculate discounts for an order
 * 
 * @param {Object} order - The order object
 * @param {Object} profile - Customer profile with tier property
 * @param {string|null} couponCode - Optional coupon code
 * @returns {number} - Total discount amount in cents (positive number)
 */
function discounts(order, profile, couponCode = null) {
  let totalDiscount = 0;
  
  // Use reference volume discounts: 5% @12, 10% @24
  const r12 = 0.05, r24 = 0.10;
  
  for (const item of order.items) {
    let itemSubtotal = item.unitPriceCents * item.qty;
    
    if (item.qty >= 24) {
      totalDiscount += Math.floor(itemSubtotal * r24);
    } else if (item.qty >= 12) {
      totalDiscount += Math.floor(itemSubtotal * r12);
    }
  }
  
  // Coupon discounts
  if (couponCode) {
    const couponDiscount = applyCoupon(couponCode, order);
    // ensure couponDiscount is positive amount (representing amount to subtract)
    totalDiscount += couponDiscount;
  }
  
  return totalDiscount;
}

/**
 * Apply coupon discount
 * @param {string} code - Coupon code
 * @param {Object} order - The order object
 * @returns {number} - Discount amount in cents (positive)
 */
function applyCoupon(code, order) {
  if (code === 'PIEROGI-BOGO') {
    let discount = 0;
    let firstSixPack = null;
    
    for (const item of order.items) {
      if (item.qty === 6) {
        if (!firstSixPack) {
          firstSixPack = item;
        } else {
          // require same filling to qualify
          if (item.filling === firstSixPack.filling) {
            discount = Math.floor(item.unitPriceCents * item.qty * 0.5);
            break;
          }
        }
      }
    }
    
    return discount;
  }
  
  if (code === 'FIRST10') {
    // 10% off orders >= $20 (2000 cents)
    let subtotal = 0;
    for (const item of order.items) {
      // include add-ons in subtotal
      subtotal += item.unitPriceCents * item.qty;
      if (item.addOns && item.addOns.length > 0) {
        const addOnPrices = {
          'sour-cream': 99,
          'fried-onion': 149,
          'bacon-bits': 199
        };
        for (const addOn of item.addOns) {
          subtotal += (addOnPrices[addOn] || 0) * item.qty;
        }
      }
    }
    if (subtotal >= 2000) {
      return Math.floor(subtotal * 0.10);
    }
    return 0;
  }
  
  return 0;
}

module.exports = { discounts };
