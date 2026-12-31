import { AMOUNT_PATTERN, parseAmount } from './amount';

describe('Amounts', () => {
  const pattern = new RegExp(`^${AMOUNT_PATTERN}$`);

  it('should have a point or a comma', () => {
    for (const [text, amount] of [['12', 12], ['12.5', 12.5], ['12,50', 12.5], ['0,05', 0.05], ['9999999999.99', 9999999999.99]]) {
      expect(text).toMatch(pattern);
      expect(parseAmount(text as string)).toBe(amount as number);
    }
  });

  it('should not be anything else', () => {
    for (const text of ['', '0', '0,00', '-5', '12.345', '1.234,50', '1,234.50', '12,', ',5', '12345678901', '1e5', 'a']) {
      expect(text).not.toMatch(pattern);
    }
  });
});
