import { AMOUNT_PATTERN, formatAmount, parseAmount } from './amount';

describe('Amounts', () => {
  const pattern = new RegExp(`^${AMOUNT_PATTERN}$`);

  it('should have a point or a comma', () => {
    for (const [text, amount] of [['12', 12], ['12.5', 12.5], ['12,50', 12.5], ['0,05', 0.05], ['9999999999.99', 9999999999.99]]) {
      expect(text).toMatch(pattern);
      expect(parseAmount(text as string)).toBe(amount);
    }
  });

  it('should not be anything else', () => {
    for (const text of ['', '0', '0,00', '-5', '12.345', '1.234,50', '1,234.50', '12,', ',5', '12345678901', '1e5', 'a']) {
      expect(text).not.toMatch(pattern);
    }
  });

  it('should start as the user would enter them', () => {
    expect(formatAmount(1250.5, 'en')).toBe('1250.50');
    expect(formatAmount(1250.5, 'de')).toBe('1250,50');
    expect(formatAmount(1250.5, 'de')).toMatch(pattern);
  });
});
