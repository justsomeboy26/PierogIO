const { total } = require('../../src/total');
const { subtotal } = require('../../src/subtotal');
const { discounts } = require('../../src/discounts');
const { deliveryFee } = require('../../src/delivery');
const { tax } = require('../../src/tax');
const { referenceTotal } = require('../../src/reference');

describe('Order Calculations', () => {
  
  describe('total', () => {
    it('should calculate complete order total', () => {
      const order = {
        items: [
          {
            sku: 'P6-POTATO', // could be any valid SKU (see README.md for examples)
            title: '6-pack Potato',
            kind: 'hot', // could be 'hot' or 'frozen'
            filling: 'potato', // could be 'potato', 'cheese', 'meat', etc.
            qty: 6, // quantity of this item
            unitPriceCents: 699, // price per unit in cents
            addOns: [], // could include 'sour-cream', 'fried-onion', 'bacon-bits'
          }
        ]
      };
      
      const context = {
        profile: { tier: 'guest' }, // could be 'guest', 'regular', or 'vip'
        delivery: {
          zone: 'local', // could be 'local' or 'outer'
          rush: false, // boolean indicating rush delivery
        },
        // coupon is optional and omitted here
      };
      
      const orderTotal = total(order, context);
      expect(orderTotal).toBeGreaterThan(0);
      expect(Number.isInteger(orderTotal)).toBe(true);
    });
  });

  it('should match the reference implementation for a representative order', () => {
    const order = {
      items: [
        {
          sku: 'P6-POTATO',
          title: '6-pack Potato',
          kind: 'hot',
          filling: 'potato',
          qty: 6,
          unitPriceCents: 699,
          addOns: ['sour-cream'],
        },
        {
          sku: 'P3-CHEESE',
          title: '3-pack Cheese',
          kind: 'frozen',
          filling: 'cheese',
          qty: 3,
          unitPriceCents: 499,
          addOns: [],
        }
      ],
      coupon: 'VIP10',
    };

    const context = {
      profile: { tier: 'vip' },
      delivery: { zone: 'outer', rush: true },
    };

    const actual = total(order, context);
    const expected = referenceTotal(order, context);
    expect(actual).toBe(expected);
  });

  it('should match reference for orders with hot items (exposes tax/delivery bug)', () => {
    const order = {
      items: [
        {
          sku: 'P12-POTATO',
          title: '12-pack Potato',
          kind: 'hot',
          filling: 'potato',
          qty: 12,
          unitPriceCents: 1299,
          addOns: ['fried-onion'],
        },
        {
          sku: 'P6-SAUER',
          title: '6-pack Sauerkraut',
          kind: 'frozen',
          filling: 'sauerkraut',
          qty: 6,
          unitPriceCents: 749,
          addOns: [],
        }
      ]
    };

    const context = {
      profile: { tier: 'guest' },
      delivery: { zone: 'local', rush: false },
    };

    const actual = total(order, context);
    const expected = referenceTotal(order, context);
    // this assertion is expected to fail initially and identify the tax/delivery bug
    expect(actual).toBe(expected);
  });

});
