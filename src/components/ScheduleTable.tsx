import type { Mode, YearRow } from '../lib/calculations'
import { formatMoney, type Currency } from '../lib/format'

interface Props {
  mode: Mode
  schedule: YearRow[]
  currency: Currency
}

export function ScheduleTable({ mode, schedule, currency }: Props) {
  const isLoan = mode === 'loan'
  const money = (value: number) => formatMoney(value, currency)
  return (
    <details className="card table-card">
      <summary>View year-by-year table</summary>
      <div className="table-scroll">
        <table>
          <caption className="sr-only">Year-by-year breakdown</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              {isLoan && <th scope="col">Principal paid</th>}
              <th scope="col">{isLoan ? 'Interest paid' : 'Interest earned'}</th>
              <th scope="col">{isLoan ? 'Balance owed' : 'Value'}</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((row) => (
              <tr key={row.year}>
                <th scope="row">{row.year}</th>
                {isLoan && <td>{money(row.principalPaid)}</td>}
                <td>{money(row.interest)}</td>
                <td>{money(row.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
