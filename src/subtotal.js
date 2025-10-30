/**
 * Calculate the subtotal for an order (before discounts, delivery, tax)
 * 
 * @param {Object} order - The order object
 * @returns {number} - Subtotal in cents
 */
function subtotal(order) {
  let total = 0;

  for (const item of order.items) {
    // Base item cost
    let itemCost = item.unitPriceCents * item.qty;

    // Add-ons cost (per pack)
    if (item.addOns && item.addOns.length > 0) {
      const addOnPrices = {
        'sour-cream': 999,
        'fried-onion': 300,
        'bacon-bits': 200
      };
      for (const addOn of item.addOns) {
        itemCost += addOnPrices[addOn] * item.qty;
      }
    }

    total += itemCost;
  }

  return total;
}

module.exports = { subtotal };
