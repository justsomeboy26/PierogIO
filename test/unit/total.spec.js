const { total } = require('../../src/total');
const { subtotal } = require('../../src/subtotal');
const { discounts } = require('../../src/discounts');
const { deliveryFee } = require('../../src/delivery');
const { tax } = require('../../src/tax');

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


    it('should calculate complete order total', () => {
      const order = {
        items: [
          {
            sku: 'P24-POTATO', // could be any valid SKU (see README.md for examples)
            title: '24-pack Potato',
            kind: 'frozen', // could be 'hot' or 'frozen'
            filling: 'potato', // could be 'potato', 'cheese', 'meat', etc.
            qty: 5, // quantity of this item
            unitPriceCents: 2399, // price per unit in cents
            addOns: ['sour-cream', 'fried-onion', 'bacon-bits'], // could include 'sour-cream', 'fried-onion', 'bacon-bits'
          }
        ]
      };
      
      const context = {
        profile: { tier: 'vip' }, // could be 'guest', 'regular', or 'vip'
        delivery: {
          zone: 'outer', // could be 'local' or 'outer'
          rush: true, // boolean indicating rush delivery
        },
        // coupon is optional and omitted here
      };
      
      const orderTotal = total(order, context);
      expect(orderTotal).toBeGreaterThan(0);
      expect(Number.isInteger(orderTotal)).toBe(true);
    });


    it('should apply volume pricing discounts (5% @ 12-pack)', () => {
      const order = {
        items: [
          { sku: 'P12-POTATO', title: '12-pack Potato', kind: 'hot', filling: 'potato', qty: 1, unitPriceCents: 1299, addOns: [] }
        ]
      };

      const context = {
        profile: { tier: 'guest' },
        delivery: { zone: 'local', rush: false },
      };

      const orderTotal = total(order, context);
      // 5% discount from 12-pack should reduce price
      expect(orderTotal).toBeLessThan(1299 * 1 * 1.08); // base + tax if hot
    });

    it('should apply 10% volume discount for 24-pack', () => {
      const order = {
        items: [
          { sku: 'P24-POTATO', title: '24-pack Potato', kind: 'hot', filling: 'potato', qty: 1, unitPriceCents: 2399, addOns: [] }
        ]
      };

      const context = {
        profile: { tier: 'guest' },
        delivery: { zone: 'local', rush: false },
      };

      const orderTotal = total(order, context);
      expect(orderTotal).toBeLessThan(2399 * 1.08);
    });

    it('should apply FIRST10 coupon for orders >= $20', () => {
      const order = {
        items: [
          { sku: 'P12-POTATO', title: '12-pack Potato', kind: 'hot', filling: 'potato', qty: 2, unitPriceCents: 1299, addOns: [] }
        ]
      };

      const context = {
        profile: { tier: 'guest' },
        delivery: { zone: 'local', rush: false },
        coupon: 'FIRST10',
      };

      const orderTotal = total(order, context);
      // should be at least 10% off total before delivery/tax
      expect(orderTotal).toBeLessThan(2 * 1299 * 1.08);
    });

    it('should charge rush delivery fee', () => {
      const order = {
        items: [
          { sku: 'P6-POTATO', title: '6-pack Potato', kind: 'hot', filling: 'potato', qty: 1, unitPriceCents: 699, addOns: [] }
        ]
      };

      const context = {
        profile: { tier: 'guest' },
        delivery: { zone: 'local', rush: true },
      };

      const normal = total(order, { ...context, delivery: { zone: 'local', rush: false } });
      const rushed = total(order, context);

      expect(rushed).toBeGreaterThan(normal);
    });

    it('should waive delivery fee for VIPs over $30 subtotal', () => {
      const order = {
        items: [
          { sku: 'P24-POTATO', title: '24-pack Potato', kind: 'frozen', filling: 'potato', qty: 1, unitPriceCents: 2399, addOns: [] }
        ]
      };

      const context = {
        profile: { tier: 'vip' },
        delivery: { zone: 'local', rush: false },
      };

      const totalWithFee = total(order, { ...context, profile: { tier: 'guest' } });
      const totalNoFee = total(order, context);
      expect(totalNoFee).toBeLessThan(totalWithFee);
    });

    it('should not apply tax on frozen items', () => {
      const order = {
        items: [
          { sku: 'P6-POTATO', title: '6-pack Potato', kind: 'frozen', filling: 'potato', qty: 1, unitPriceCents: 699, addOns: [] }
        ]
      };

      const context = {
        profile: { tier: 'guest' },
        delivery: { zone: 'local', rush: false },
      };

      const frozenTotal = total(order, context);
      const hotTotal = total({
        items: [{ ...order.items[0], kind: 'hot' }]
      }, context);

      expect(hotTotal).toBeGreaterThan(frozenTotal); // tax applied on hot only
    });

    it('should include add-ons in subtotal and tax if hot', () => {
      const order = {
        items: [
          {
            sku: 'P6-POTATO',
            title: '6-pack Potato',
            kind: 'hot',
            filling: 'potato',
            qty: 1,
            unitPriceCents: 699,
            addOns: ['sour-cream', 'bacon-bits']
          }
        ]
      };

      const context = {
        profile: { tier: 'guest' },
        delivery: { zone: 'local', rush: false },
      };

      const withAddOns = total(order, context);
      const noAddOns = total({
        items: [{ ...order.items[0], addOns: [] }]
      }, context);

      expect(withAddOns).toBeGreaterThan(noAddOns);
    });



  });

});


