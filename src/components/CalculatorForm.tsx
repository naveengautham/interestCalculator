import { CURRENCIES, type Currency } from '../lib/format'
import { LIMITS, type FormErrors, type FormValues, type Mode } from '../lib/calculations'

interface Props {
  mode: Mode
  values: FormValues
  errors: FormErrors
  currency: Currency
  onModeChange: (mode: Mode) => void
  onValueChange: (field: keyof FormValues, value: string) => void
  onCurrencyChange: (currency: Currency) => void
}

interface FieldProps {
  id: keyof FormValues
  label: string
  hint: string
  suffix?: string
  value: string
  error?: string
  onChange: (value: string) => void
}

function Field({ id, label, hint, suffix, value, error, onChange }: FieldProps) {
  const hintId = `${id}-hint`
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <input
          id={id}
          name={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          value={value}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix && <span className="suffix" aria-hidden="true">{suffix}</span>}
      </div>
      <p id={hintId} className="hint">{hint}</p>
      {error && (
        <p id={errorId} className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

export function CalculatorForm({
  mode,
  values,
  errors,
  currency,
  onModeChange,
  onValueChange,
  onCurrencyChange,
}: Props) {
  const isLoan = mode === 'loan'
  return (
    <form className="card form" aria-labelledby="form-heading" onSubmit={(event) => event.preventDefault()} noValidate>
      <h2 id="form-heading" className="section-title">Your details</h2>
      <fieldset className="modes">
        <legend>What do you want to calculate?</legend>
        <label className={isLoan ? 'mode active' : 'mode'}>
          <input type="radio" name="mode" value="loan" checked={isLoan} onChange={() => onModeChange('loan')} />
          <span className="mode-text">
            <span className="mode-title">Loan repayment</span>
            <span className="mode-desc">Monthly payment and total interest</span>
          </span>
        </label>
        <label className={!isLoan ? 'mode active' : 'mode'}>
          <input
            type="radio"
            name="mode"
            value="investment"
            checked={!isLoan}
            onChange={() => onModeChange('investment')}
          />
          <span className="mode-text">
            <span className="mode-title">Investment growth</span>
            <span className="mode-desc">What your money grows to</span>
          </span>
        </label>
      </fieldset>

      <div className="field">
        <label htmlFor="currency">Currency</label>
        <select
          id="currency"
          value={currency}
          onChange={(event) => onCurrencyChange(event.target.value as Currency)}
        >
          {CURRENCIES.map((code) => (
            <option key={code} value={code}>
              {code}
            </option>
          ))}
        </select>
      </div>

      <Field
        id="principal"
        label={isLoan ? 'Loan amount' : 'Starting amount'}
        hint={isLoan ? 'The total you borrow.' : 'The amount you invest on day one.'}
        value={values.principal}
        error={errors.principal}
        onChange={(v) => onValueChange('principal', v)}
      />
      <Field
        id="rate"
        label="Interest rate per year"
        suffix="%"
        hint={`Between ${LIMITS.rate.min} and ${LIMITS.rate.max}. Example: 7.5`}
        value={values.rate}
        error={errors.rate}
        onChange={(v) => onValueChange('rate', v)}
      />
      <Field
        id="years"
        label="Term"
        suffix="years"
        hint={`Whole years, ${LIMITS.years.min} to ${LIMITS.years.max}.`}
        value={values.years}
        error={errors.years}
        onChange={(v) => onValueChange('years', v)}
      />
      <p className="note">Results update as you type. Interest is compounded monthly.</p>
    </form>
  )
}
