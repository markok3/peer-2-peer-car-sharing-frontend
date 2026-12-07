const currencyFormatters = new Map<string, Intl.NumberFormat>();

/** "€45": whole-unit price in the given currency. */
export function formatPrice(amount: number, currency = "EUR", locale = "en-IE"): string {
  const key = `${locale}-${currency}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 });
    currencyFormatters.set(key, formatter);
  }
  return formatter.format(amount);
}

/** "Jun 12": short date for search fields. */
export function formatShortDate(date: Date, locale = "en-GB"): string {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
}

const moneyFormatters = new Map<string, Intl.NumberFormat>();

/** "€45.50": an amount with cents, for payments and receipts. */
export function formatMoney(amount: number, currency = "EUR", locale = "en-IE"): string {
  const key = `${locale}-${currency}`;
  let formatter = moneyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 });
    moneyFormatters.set(key, formatter);
  }
  return formatter.format(amount);
}
