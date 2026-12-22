export type Mode = 'loan' | 'investment'

export interface CalculatorInput {
  mode: Mode
  /** Loan amount or starting investment. */
  principal: number
  /** Nominal annual rate in percent, e.g. 7.5. */
  annualRatePercent: number
  years: number
}

export interface YearRow {
  year: number
  /** Loan: principal repaid this year. Investment: 0 (nothing is added after the start). */
  principalPaid: number
  interest: number
  /** Loan: remaining balance. Investment: total value. */
  balance: number
}

export interface CalculationResult {
  /** Loan: monthly EMI. Investment: null. */
  monthlyPayment: number | null
  totalInterest: number
  /** Loan: total repaid. Investment: final value. */
  totalAmount: number
  schedule: YearRow[]
}

export const LIMITS = {
  principal: { min: 1, max: 1_000_000_000 },
  rate: { min: 0, max: 100 },
  years: { min: 1, max: 50 },
} as const

/** Rounds to cents so displayed totals add up. */
const round2 = (value: number) => Math.round(value * 100) / 100

function calculateLoan({ principal, annualRatePercent, years }: CalculatorInput): CalculationResult {
  const months = years * 12
  const monthlyRate = annualRatePercent / 100 / 12
  const payment =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * (1 + monthlyRate) ** months) / ((1 + monthlyRate) ** months - 1)

  const schedule: YearRow[] = []
  let balance = principal
  for (let year = 1; year <= years; year++) {
    let interest = 0
    let principalPaid = 0
    for (let m = 0; m < 12; m++) {
      const monthInterest = balance * monthlyRate
      const monthPrincipal = Math.min(payment - monthInterest, balance)
      interest += monthInterest
      principalPaid += monthPrincipal
      balance -= monthPrincipal
    }
    schedule.push({
      year,
      principalPaid: round2(principalPaid),
      interest: round2(interest),
      balance: round2(Math.max(balance, 0)),
    })
  }

  const totalAmount = round2(payment * months)
  return {
    monthlyPayment: round2(payment),
    totalInterest: round2(totalAmount - principal),
    totalAmount,
    schedule,
  }
}

function calculateInvestment({ principal, annualRatePercent, years }: CalculatorInput): CalculationResult {
  const monthlyRate = annualRatePercent / 100 / 12
  const schedule: YearRow[] = []
  let value = principal
  for (let year = 1; year <= years; year++) {
    const start = value
    value = start * (1 + monthlyRate) ** 12
    schedule.push({
      year,
      principalPaid: 0,
      interest: round2(value - start),
      balance: round2(value),
    })
  }
  const totalAmount = round2(value)
  return {
    monthlyPayment: null,
    totalInterest: round2(totalAmount - principal),
    totalAmount,
    schedule,
  }
}

export function calculate(input: CalculatorInput): CalculationResult {
  return input.mode === 'loan' ? calculateLoan(input) : calculateInvestment(input)
}

export interface FormValues {
  principal: string
  rate: string
  years: string
}

export interface FormErrors {
  principal?: string
  rate?: string
  years?: string
}

/** Parses a user-typed number, allowing thousands separators. Returns NaN when invalid. */
export function parseNumber(text: string): number {
  const cleaned = text.replace(/,/g, '').trim()
  if (cleaned === '' || !/^\d*\.?\d+$|^\d+\.$/.test(cleaned)) return NaN
  return Number(cleaned)
}

export function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  const principal = parseNumber(values.principal)
  const rate = parseNumber(values.rate)
  const years = parseNumber(values.years)

  if (Number.isNaN(principal)) errors.principal = 'Enter the amount as a number, for example 250000.'
  else if (principal < LIMITS.principal.min || principal > LIMITS.principal.max)
    errors.principal = `Amount must be between ${LIMITS.principal.min.toLocaleString('en-US')} and ${LIMITS.principal.max.toLocaleString('en-US')}.`

  if (Number.isNaN(rate)) errors.rate = 'Enter the rate as a number, for example 7.5.'
  else if (rate < LIMITS.rate.min || rate > LIMITS.rate.max)
    errors.rate = `Rate must be between ${LIMITS.rate.min} and ${LIMITS.rate.max}%.`

  if (Number.isNaN(years) || !Number.isInteger(years))
    errors.years = 'Enter a whole number of years, for example 10.'
  else if (years < LIMITS.years.min || years > LIMITS.years.max)
    errors.years = `Term must be between ${LIMITS.years.min} and ${LIMITS.years.max} years.`

  return errors
}
