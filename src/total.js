const { subtotal } = require('./subtotal');
const { discounts } = require('./discounts');
const { deliveryFee } = require('./delivery');
const { tax } = require('./tax');

/**
 * Calculate the total cost of an order
 * 
 * TOTAL = SUBTOTAL - DISCOUNTS + DELIVERY + TAX
 *
 * @param {Object} order - The order object with items array
 * @param {Object} context - Context containing profile, delivery, and optional coupon
 * @returns {number} - Total cost in cents
 */
function total(order, context = {}) {
  const { profile = {}, delivery = {}, coupon = null } = context;

  const orderSubtotal = subtotal(order);
  const orderDiscounts = discounts(order, profile, coupon);
  const orderDelivery = deliveryFee(order, delivery, profile, coupon);
  const orderTax = tax(order, context);

  const orderTotal = orderSubtotal - orderDiscounts + orderDelivery + orderTax;
  return orderTotal;
}

module.exports = { total };
