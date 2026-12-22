import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { CalculationResult, Mode } from '../lib/calculations'
import { formatCompact, formatMoney, type Currency } from '../lib/format'

interface Props {
  mode: Mode
  principal: number
  result: CalculationResult
  currency: Currency
}

const PRINCIPAL_COLOR = '#1d4ed8'
const INTEREST_COLOR = '#c2410c'

export function Charts({ mode, principal, result, currency }: Props) {
  const isLoan = mode === 'loan'
  const money = (value: number) => formatMoney(value, currency)
  const tooltipValue = (value: unknown) => money(Number(value))

  const principalLabel = isLoan ? 'Principal' : 'Amount invested'
  const interestLabel = isLoan ? 'Interest' : 'Interest earned'

  const split = [
    { name: principalLabel, value: principal, color: PRINCIPAL_COLOR },
    { name: interestLabel, value: result.totalInterest, color: INTEREST_COLOR },
  ]
  const interestShare = Math.round((result.totalInterest / result.totalAmount) * 100)

  const balanceSeries = [
    { year: 0, balance: principal },
    ...result.schedule.map(({ year, balance }) => ({ year, balance })),
  ]
  const last = result.schedule[result.schedule.length - 1]

  return (
    <div className="charts">
      <section className="card chart" aria-labelledby="split-heading">
        <h2 id="split-heading">{isLoan ? 'Where your money goes' : 'How your money grows'}</h2>
        <div
          role="img"
          aria-label={`${principalLabel} ${money(principal)}, ${interestLabel.toLowerCase()} ${money(result.totalInterest)}. Interest is ${interestShare}% of the total.`}
          className="chart-box"
        >
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={split} dataKey="value" nameKey="name" innerRadius={60} outerRadius={95} paddingAngle={2}>
                {split.map((slice) => (
                  <Cell key={slice.name} fill={slice.color} />
                ))}
              </Pie>
              <Tooltip formatter={tooltipValue} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <p className="caption">Interest is {interestShare}% of the total {isLoan ? 'you repay' : 'final value'}.</p>
      </section>

      <section className="card chart" aria-labelledby="balance-heading">
        <h2 id="balance-heading">{isLoan ? 'Balance still owed, year by year' : 'Investment value, year by year'}</h2>
        <div
          role="img"
          aria-label={`${isLoan ? 'Balance owed' : 'Value'} goes from ${money(principal)} at the start to ${money(last.balance)} after ${last.year} years.`}
          className="chart-box"
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={balanceSeries} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Year', position: 'insideBottom', offset: -2 }} />
              <YAxis tickFormatter={(v) => formatCompact(Number(v), currency)} width={70} />
              <Tooltip formatter={tooltipValue} labelFormatter={(y) => `Year ${y}`} />
              <Area
                type="monotone"
                dataKey="balance"
                name={isLoan ? 'Balance owed' : 'Value'}
                stroke={PRINCIPAL_COLOR}
                fill={PRINCIPAL_COLOR}
                fillOpacity={0.2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card chart wide" aria-labelledby="yearly-heading">
        <h2 id="yearly-heading">{isLoan ? 'Each year: principal vs interest paid' : 'Interest earned each year'}</h2>
        <div
          role="img"
          aria-label={
            isLoan
              ? `Bar chart of principal and interest paid in each of ${last.year} years. Interest falls and principal rises over time.`
              : `Bar chart of interest earned in each of ${last.year} years. Interest rises every year.`
          }
          className="chart-box"
        >
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={result.schedule} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" label={{ value: 'Year', position: 'insideBottom', offset: -2 }} />
              <YAxis tickFormatter={(v) => formatCompact(Number(v), currency)} width={70} />
              <Tooltip formatter={tooltipValue} labelFormatter={(y) => `Year ${y}`} />
              <Legend />
              {isLoan && <Bar dataKey="principalPaid" name="Principal" stackId="a" fill={PRINCIPAL_COLOR} />}
              <Bar dataKey="interest" name="Interest" stackId="a" fill={INTEREST_COLOR} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
