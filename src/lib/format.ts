export const CURRENCIES = ['USD', 'INR', 'EUR', 'GBP'] as const
export type Currency = (typeof CURRENCIES)[number]

const LOCALES: Record<Currency, string> = {
  USD: 'en-US',
  INR: 'en-IN',
  EUR: 'de-DE',
  GBP: 'en-GB',
}

export function formatMoney(value: number, currency: Currency): string {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value)
}

/** Short form for chart axes, e.g. 1.2M. */
export function formatCompact(value: number, currency: Currency): string {
  return new Intl.NumberFormat(LOCALES[currency], {
    style: 'currency',
    currency,
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}
