const { tax } = require('../../src/tax');
const { TaxAPI } = require('../../apis/tax-api');

describe('Tax Calculation', () => {
  it('applies tax per item kind using TaxAPI basis points', () => {
    const order = {
      items: [
        { sku: 'P6-POTATO', title: '6-pack Potato', kind: 'hot', filling: 'potato', qty: 6, unitPriceCents: 699 },
        { sku: 'P6-CHEESE', title: '6-pack Cheese', kind: 'frozen', filling: 'cheese', qty: 6, unitPriceCents: 599 },
      ],
    };

    const delivery = { zone: 'local', rush: false };

    const expectedTax = order.items.reduce((sum, item) => {
      const rateBps = TaxAPI.lookup(item.kind);
      const rate = rateBps / 10000;
      const itemSubtotal = item.unitPriceCents * item.qty;
      return sum + Math.floor(itemSubtotal * rate);
    }, 0);

    const result = tax(order, delivery);
    expect(result).toBe(expectedTax);
  });

  it('returns zero tax when there are no hot items', () => {
    const order = {
      items: [
        { sku: 'P6-CHEESE', title: '6-pack Cheese', kind: 'frozen', filling: 'cheese', qty: 6, unitPriceCents: 599 },
      ],
    };

    const delivery = { zone: 'local', rush: false };

    const result = tax(order, delivery);
    expect(result).toBe(0);
  });
});


