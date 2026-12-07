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

/** "€10" or "€1.50": a fee, with cents only when it has some. */
export function formatFee(amount: number, currency = "EUR", locale = "en-IE"): string {
  return Number.isInteger(amount) ? formatPrice(amount, currency, locale) : formatMoney(amount, currency, locale);
}

/** "Tue 8 Dec at 14:30": a moment in the person's own time zone, for deadlines and expiry times. */
export function formatMoment(iso: string, locale = "en-GB"): string {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(date);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(date);
  return `${day} at ${time}`;
}
