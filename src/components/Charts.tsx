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
import { COLORS, make3DBar } from './chart3d'

interface Props {
  mode: Mode
  principal: number
  result: CalculationResult
  currency: Currency
}

const PrincipalBar = make3DBar('principal')
const InterestBar = make3DBar('interest')

const DONUT_HEIGHT = 260
const DONUT_CY = 112
/** Stacked copies under the donut, each 2px lower, form its visible thickness. */
const DONUT_DEPTH_LAYERS = [12, 10, 8, 6, 4, 2]

const tooltipStyle = {
  contentStyle: {
    borderRadius: 12,
    border: '1px solid #e0e7ff',
    boxShadow: '0 12px 30px rgba(49, 46, 129, 0.18)',
    padding: '8px 12px',
  },
  labelStyle: { fontWeight: 700, color: '#111827' },
}

const axisTick = { fill: '#374151', fontSize: 13 }

export function Charts({ mode, principal, result, currency }: Props) {
  const isLoan = mode === 'loan'
  const money = (value: number) => formatMoney(value, currency)
  const tooltipValue = (value: unknown) => money(Number(value))
  const compact = (value: unknown) => formatCompact(Number(value), currency)

  const principalLabel = isLoan ? 'Principal' : 'Amount invested'
  const interestLabel = isLoan ? 'Interest' : 'Interest earned'

  const split = [
    { name: principalLabel, value: principal, series: 'principal' as const },
    { name: interestLabel, value: result.totalInterest, series: 'interest' as const },
  ]
  const interestShare = result.totalAmount > 0 ? Math.round((result.totalInterest / result.totalAmount) * 100) : 0

  const balanceSeries = [{ year: 0, balance: principal }, ...result.schedule.map(({ year, balance }) => ({ year, balance }))]
  const last = result.schedule[result.schedule.length - 1]

  return (
    <div className="charts">
      <section className="card chart" aria-labelledby="split-heading">
        <h2 id="split-heading">{isLoan ? 'Where your money goes' : 'How your money grows'}</h2>
        <div
          role="img"
          aria-label={`${principalLabel} ${money(principal)}, ${interestLabel.toLowerCase()} ${money(result.totalInterest)}. Interest is ${interestShare}% of the total.`}
          className="chart-box donut-box"
        >
          <ResponsiveContainer width="100%" height={DONUT_HEIGHT}>
            <PieChart>
              {DONUT_DEPTH_LAYERS.map((offset) => (
                <Pie
                  key={offset}
                  data={split}
                  dataKey="value"
                  cy={DONUT_CY + offset}
                  innerRadius={58}
                  outerRadius={96}
                  stroke="none"
                  isAnimationActive={false}
                  legendType="none"
                  tooltipType="none"
                >
                  {split.map((slice) => (
                    <Cell key={slice.name} fill={COLORS[slice.series].side} />
                  ))}
                </Pie>
              ))}
              <Pie
                data={split}
                dataKey="value"
                nameKey="name"
                cy={DONUT_CY}
                innerRadius={58}
                outerRadius={96}
                stroke="#fff"
                strokeWidth={2}
                isAnimationActive={false}
              >
                {split.map((slice) => (
                  <Cell key={slice.name} fill={`url(#grad-${slice.series})`} />
                ))}
              </Pie>
              <Tooltip formatter={tooltipValue} {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center" aria-hidden="true" style={{ top: DONUT_CY }}>
            <span className="donut-value">{interestShare}%</span>
            <span className="donut-label">interest</span>
          </div>
        </div>
        <ul className="legend" aria-hidden="true">
          {split.map((slice) => (
            <li key={slice.name}>
              <span className={`swatch ${slice.series}`} />
              {slice.name}
              <strong>{money(slice.value)}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="card chart" aria-labelledby="balance-heading">
        <h2 id="balance-heading">{isLoan ? 'Balance still owed, year by year' : 'Investment value, year by year'}</h2>
        <div
          role="img"
          aria-label={`${isLoan ? 'Balance owed' : 'Value'} goes from ${money(principal)} at the start to ${money(last.balance)} after ${last.year} years.`}
          className="chart-box"
        >
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={balanceSeries} margin={{ top: 12, right: 16, left: 4, bottom: 24 }}>
              <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="year" tick={axisTick} tickLine={false} axisLine={{ stroke: '#d1d5db' }} label={{ value: 'Year', position: 'insideBottom', offset: -16, fill: '#4b5563' }} />
              <YAxis tickFormatter={compact} tick={axisTick} tickLine={false} axisLine={false} width={72} />
              <Tooltip formatter={tooltipValue} labelFormatter={(y) => `Year ${y}`} {...tooltipStyle} />
              <Area
                type="monotone"
                dataKey="balance"
                name={isLoan ? 'Balance owed' : 'Value'}
                stroke={COLORS.principal.base}
                strokeWidth={3}
                fill="url(#grad-area)"
                className="area-3d"
                activeDot={{ r: 7, stroke: '#fff', strokeWidth: 3 }}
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
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={result.schedule} margin={{ top: 16, right: 20, left: 4, bottom: 24 }} barCategoryGap="22%">
              <CartesianGrid strokeDasharray="4 6" vertical={false} stroke="#e5e7eb" />
              <XAxis dataKey="year" tick={axisTick} tickLine={false} axisLine={{ stroke: '#d1d5db' }} label={{ value: 'Year', position: 'insideBottom', offset: -16, fill: '#4b5563' }} />
              <YAxis tickFormatter={compact} tick={axisTick} tickLine={false} axisLine={false} width={72} />
              <Tooltip formatter={tooltipValue} labelFormatter={(y) => `Year ${y}`} cursor={{ fill: 'rgba(99, 102, 241, 0.08)' }} {...tooltipStyle} />
              <Legend verticalAlign="top" align="right" iconType="circle" wrapperStyle={{ paddingBottom: 12, color: '#111827' }} />
              {isLoan && <Bar dataKey="principalPaid" name="Principal" stackId="a" fill={COLORS.principal.base} shape={PrincipalBar} />}
              <Bar dataKey="interest" name={isLoan ? 'Interest' : 'Interest earned'} stackId="a" fill={COLORS.interest.base} shape={InterestBar} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  )
}
