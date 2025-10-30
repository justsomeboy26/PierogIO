const { TaxAPI } = require('../apis/tax-api');
const { discounts } = require('./discounts');
const { deliveryFee } = require('./delivery');
const { subtotal } = require('./subtotal');

/**
 * Calculate tax for an order (following reference implementation)
 * 
 * @param {Object} order - The order object with items array
 * @param {Object} context - Context containing profile, delivery, and optional coupon
 * @returns {number} - Tax amount in cents
 */
function tax(order, context) {
  const { profile = {}, delivery = {}, coupon = null } = context || {};
  let t = 0; // total including add-ons
  let ht = 0; // hot items base (unitPrice * qty)
  let hasHot = false;

  const addOnPrices = {
    'sour-cream': 99,
    'fried-onion': 149,
    'bacon-bits': 199
  };

  for (const it of order.items) {
    let x = it.unitPriceCents * it.qty;
    if (it.addOns && it.addOns.length) {
      for (const a of it.addOns) {
        x += (addOnPrices[a] || 0) * it.qty;
      }
    }
    t += x;
    if (it.kind === 'hot') {
      ht += it.unitPriceCents * it.qty;
      hasHot = true;
    }
  }

  const td = discounts(order, profile, coupon); // total discounts (volume + coupon)
  // delivery charge should consider coupon & profile
  const dc = deliveryFee(order, delivery, profile, coupon);

  let taxBase = 0;
  if (hasHot) {
    const dp = t > 0 ? td / t : 0;
    const hotAfterDiscount = ht - Math.floor(ht * dp);
    taxBase = hotAfterDiscount + dc;
  }

  const tx = Math.floor(taxBase * 0.08);
  return tx;
}

module.exports = { tax };
