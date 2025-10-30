const assert = require('assert');
const { deliveryFee } = require('../../src/delivery');

/*
  Simple smoke test for deliveryFee (no test runner).
  Run with: node test/unit/delivery.spec.js
*/

const order = {
  items: [
    {
      sku: 'P6-POTATO',
      title: '6-pack Potato',
      kind: 'hot',
      filling: 'potato',
      qty: 6,
      unitPriceCents: 699,
      addOns: [],
    },
  ],
};

const profile = { tier: 'guest' };
const delivery = { zone: 'local', rush: false };

const fee = deliveryFee(order, delivery, profile);

// basic assertions similar to test/unit/total.spec.js
assert(Number.isInteger(fee), 'deliveryFee should return an integer number of cents');
assert(fee >= 0, 'deliveryFee should not be negative');

console.log('delivery.spec.js OK — deliveryFee returned', fee, 'cents');