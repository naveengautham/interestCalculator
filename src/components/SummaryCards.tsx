import type { CalculationResult, Mode } from '../lib/calculations'
import { formatMoney, type Currency } from '../lib/format'
import { StatIcon, type StatIconKind } from './Illustrations'

interface Props {
  mode: Mode
  principal: number
  result: CalculationResult
  currency: Currency
}

export function SummaryCards({ mode, principal, result, currency }: Props) {
  const money = (value: number) => formatMoney(value, currency)
  const items: { label: string; value: string; icon: StatIconKind; highlight?: boolean }[] =
    mode === 'loan'
      ? [
          { label: 'Monthly payment', value: money(result.monthlyPayment ?? 0), icon: 'payment', highlight: true },
          { label: 'Amount borrowed', value: money(principal), icon: 'principal' },
          { label: 'Total interest', value: money(result.totalInterest), icon: 'interest' },
          { label: 'Total to repay', value: money(result.totalAmount), icon: 'total' },
        ]
      : [
          { label: 'Final value', value: money(result.totalAmount), icon: 'total', highlight: true },
          { label: 'Amount invested', value: money(principal), icon: 'principal' },
          { label: 'Interest earned', value: money(result.totalInterest), icon: 'interest' },
        ]
  return (
    <section className="card summary-card" aria-labelledby="summary-heading">
      <h2 id="summary-heading" className="section-title">Your results</h2>
      <dl className="summary">
        {items.map((item) => (
          <div key={item.label} className={item.highlight ? 'stat highlight' : 'stat'}>
            <StatIcon kind={item.icon} />
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
