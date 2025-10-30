const { tax } = require('../../src/tax');

describe('tax', () => {
  it('should charge tax for hot items', () => {
    const order = {
      items: [
        {
          sku: 'P6-POTATO',
          title: '6-pack Potato',
          kind: 'hot',
          filling: 'potato',
          qty: 6,
          unitPriceCents: 699,
          addOns: []
        }
      ]
    };

    const delivery = { zone: 'local', rush: false };

    const t = tax(order, delivery);

    // Expect tax to be a positive integer for hot items
    expect(Number.isInteger(t)).toBe(true);
    expect(t).toBeGreaterThan(0);
  });
});
