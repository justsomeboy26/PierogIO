const { TaxAPI } = require('../apis/tax-api');

/**
 * Calculate tax for an order
  * 
 * @param {Object} order - The order object with items array
 * @param {Object} delivery - Delivery information
 * @returns {number} - Tax amount in cents
 */
function tax(order, delivery) {
  let totalTax = 0;

  for (const item of order.items) {
    const itemTotal = item.unitPriceCents * item.qty;
    const taxRateBps = TaxAPI.lookup(item.kind);
    const taxRate = taxRateBps / 10000; // convert basis points to decimal
    const itemTax = Math.floor(itemTotal * taxRate);
    totalTax += itemTax;
  }

  return totalTax;
}

module.exports = { tax };
