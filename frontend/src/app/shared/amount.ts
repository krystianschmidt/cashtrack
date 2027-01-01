/**
 * Up to two decimals after a point or a comma, but not zero. Fields of the type "number" are no option: browsers in
 * English turn "12,50" into 1250.
 */
export const AMOUNT_PATTERN = '(?=.*[1-9])\\d{1,10}([.,]\\d\\d?)?';

export function parseAmount(text: string): number {
  return Number(text.replace(',', '.'));
}

/** As the user would enter it, such as 1250.50 in English and 1250,50 in German. */
export function formatAmount(amount: number, language: string): string {
  return amount.toLocaleString(language, { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
}
