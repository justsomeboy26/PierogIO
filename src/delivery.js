/**
 * Calculate delivery fee
 * 
 * @param {Object} order - The order object
 * @param {Object} delivery - Delivery information with zone and rush properties
 * @param {Object} profile - Customer profile with tier property
 * @param {string|null} coupon - Optional coupon code
 * @returns {number} - Delivery fee in cents
 */
const { subtotal } = require('./subtotal');
const { discounts } = require('./discounts');

function deliveryFee(order, delivery, profile, coupon = null) {
  // total before discounts (includes add-ons)
  const t = subtotal(order);
  // total discounts (volume + coupon)
  const td = discounts(order, profile, coupon);
  const ad = t - td;

  const freeDeliveryThresholds = {
    'guest': 5000,    // $50
    'regular': 4000,  // $40
    'vip': 3000       // $30
  };

  let threshold = freeDeliveryThresholds[profile && profile.tier] || freeDeliveryThresholds['guest'];

  // If discounted subtotal meets or exceeds threshold -> free base delivery (only rush if present)
  if (ad >= threshold) {
    return delivery.rush ? 299 : 0;
  }

  // Base delivery fee (single fee per order)
  let fee = delivery.zone === 'local' ? 399 : 699;

  if (delivery.rush) {
    fee += 299;
  }

  return fee;
}

module.exports = { deliveryFee };
