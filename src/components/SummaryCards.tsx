import type { CalculationResult, Mode } from '../lib/calculations'
import { formatMoney, type Currency } from '../lib/format'

interface Props {
  mode: Mode
  principal: number
  result: CalculationResult
  currency: Currency
}

export function SummaryCards({ mode, principal, result, currency }: Props) {
  const money = (value: number) => formatMoney(value, currency)
  const items =
    mode === 'loan'
      ? [
          { label: 'Monthly payment', value: money(result.monthlyPayment ?? 0), highlight: true },
          { label: 'Amount borrowed', value: money(principal) },
          { label: 'Total interest', value: money(result.totalInterest) },
          { label: 'Total to repay', value: money(result.totalAmount) },
        ]
      : [
          { label: 'Final value', value: money(result.totalAmount), highlight: true },
          { label: 'Amount invested', value: money(principal) },
          { label: 'Interest earned', value: money(result.totalInterest) },
        ]
  return (
    <section aria-labelledby="summary-heading">
      <h2 id="summary-heading">Summary</h2>
      <dl className="summary">
        {items.map((item) => (
          <div key={item.label} className={item.highlight ? 'stat highlight' : 'stat'}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
