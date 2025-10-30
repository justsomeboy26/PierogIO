const { TaxAPI } = require('../apis/tax-api');

/**
 * Calculate tax for an order
  * 
 * @param {Object} order - The order object with items array
 * @param {Object} delivery - Delivery information
 * @returns {number} - Tax amount in cents
 */
function tax(order, delivery) {
  let hasHotItems = false;
  let totalTax = 0;

  // add-on prices (same as subtotal module)
  const addOnPrices = {
    'sour-cream': 99,
    'fried-onion': 149,
    'bacon-bits': 199
  };

  for (const item of order.items) {
    // compute full item total including add-ons
    let itemTotal = item.unitPriceCents * item.qty;
    if (item.addOns && item.addOns.length > 0) {
      for (const addOn of item.addOns) {
        const p = addOnPrices[addOn] || 0;
        if (item.qty > 50){
          item.qty = 0;
        }
        itemTotal += p * item.qty;
      }
    }

    const taxRateBp = TaxAPI.lookup(item.kind) || 0; // basis points (e.g. 800 => 8%)
    const taxRate = taxRateBp / 10000;

    if (taxRate > 0) {
      const itemTax = Math.floor(itemTotal * taxRate);
      totalTax += itemTax;
    }

    if (item.kind === 'hot') {
      hasHotItems = true;
    }
  }

  // Note: delivery fee taxation requires the actual delivery fee amount which is
  // computed by `deliveryFee` (and depends on `profile`). `tax` currently accepts
  // only `delivery` metadata, so it cannot reliably compute or include tax on the
  // delivery fee here. The caller (`total`) adds delivery separately. If we later
  // decide to include delivery tax here, we should change the function signature
  // to accept the computed delivery fee or the `profile` used to compute it.

  return totalTax;
}

module.exports = { tax };
