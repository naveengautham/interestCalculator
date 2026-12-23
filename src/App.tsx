import { useMemo, useState } from 'react'
import { CalculatorForm } from './components/CalculatorForm'
import { ChartDefs } from './components/chart3d'
import { Charts } from './components/Charts'
import { HeroIllustration } from './components/Illustrations'
import { ScheduleTable } from './components/ScheduleTable'
import { SummaryCards } from './components/SummaryCards'
import { calculate, parseNumber, validate, type FormValues, type Mode } from './lib/calculations'
import type { Currency } from './lib/format'

const DEFAULTS: FormValues = { principal: '250000', rate: '7.5', years: '15' }

export default function App() {
  const [mode, setMode] = useState<Mode>('loan')
  const [currency, setCurrency] = useState<Currency>('USD')
  const [values, setValues] = useState<FormValues>(DEFAULTS)

  const errors = useMemo(() => validate(values), [values])
  const isValid = Object.keys(errors).length === 0

  const input = useMemo(
    () =>
      isValid
        ? {
            mode,
            principal: parseNumber(values.principal),
            annualRatePercent: parseNumber(values.rate),
            years: parseNumber(values.years),
          }
        : null,
    [isValid, mode, values],
  )
  const result = useMemo(() => (input ? calculate(input) : null), [input])

  return (
    <>
      <a className="skip-link" href="#results">Skip to results</a>
      <ChartDefs />
      <header className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">Free · No sign-up · Runs in your browser</p>
            <h1>Interest &amp; Loan Calculator</h1>
            <p className="lead">Enter an amount, a rate and a term. See what you pay or earn, in clear charts.</p>
          </div>
          <HeroIllustration />
        </div>
      </header>
      <main className="layout">
        <CalculatorForm
          mode={mode}
          values={values}
          errors={errors}
          currency={currency}
          onModeChange={setMode}
          onValueChange={(field, value) => setValues((prev) => ({ ...prev, [field]: value }))}
          onCurrencyChange={setCurrency}
        />
        <div id="results" tabIndex={-1} className="results" aria-live="polite">
          {input && result ? (
            <>
              <SummaryCards mode={mode} principal={input.principal} result={result} currency={currency} />
              <Charts mode={mode} principal={input.principal} result={result} currency={currency} />
              <ScheduleTable mode={mode} schedule={result.schedule} currency={currency} />
            </>
          ) : (
            <div className="card empty">
              <p>Fix the highlighted fields to see your results.</p>
            </div>
          )}
        </div>
      </main>
      <footer className="site-footer">
        <p>Estimates only. Real products may add fees, taxes or different compounding.</p>
      </footer>
    </>
  )
}
