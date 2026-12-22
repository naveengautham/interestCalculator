import { calculate, parseNumber, validate } from './calculations'

describe('calculate loan', () => {
  it('matches a known EMI (100000 at 12% for 1 year = 8884.88)', () => {
    const r = calculate({ mode: 'loan', principal: 100000, annualRatePercent: 12, years: 1 })
    expect(r.monthlyPayment).toBeCloseTo(8884.88, 2)
    expect(r.totalAmount).toBeCloseTo(8884.88 * 12, 1)
  })

  it('pays the balance down to zero and principal repaid equals the loan', () => {
    const r = calculate({ mode: 'loan', principal: 250000, annualRatePercent: 7.5, years: 15 })
    expect(r.schedule).toHaveLength(15)
    expect(r.schedule.at(-1)?.balance).toBe(0)
    const repaid = r.schedule.reduce((sum, row) => sum + row.principalPaid, 0)
    expect(repaid).toBeCloseTo(250000, 0)
  })

  it('handles a 0% rate without dividing by zero', () => {
    const r = calculate({ mode: 'loan', principal: 12000, annualRatePercent: 0, years: 1 })
    expect(r.monthlyPayment).toBe(1000)
    expect(r.totalInterest).toBe(0)
  })
})

describe('calculate investment', () => {
  it('compounds monthly', () => {
    const r = calculate({ mode: 'investment', principal: 1000, annualRatePercent: 12, years: 1 })
    expect(r.totalAmount).toBeCloseTo(1126.83, 2)
    expect(r.monthlyPayment).toBeNull()
  })

  it('grows by nothing at 0%', () => {
    const r = calculate({ mode: 'investment', principal: 1000, annualRatePercent: 0, years: 5 })
    expect(r.totalAmount).toBe(1000)
    expect(r.totalInterest).toBe(0)
  })
})

describe('parseNumber', () => {
  it.each([
    ['1,000.5', 1000.5],
    [' 7.5 ', 7.5],
    ['.5', 0.5],
  ])('parses %s', (text, expected) => expect(parseNumber(text)).toBe(expected))

  it.each(['', 'abc', '1e5', '-5', '1.2.3'])('rejects %j', (text) =>
    expect(parseNumber(text)).toBeNaN(),
  )
})

describe('validate', () => {
  it('accepts valid values', () => {
    expect(validate({ principal: '5000', rate: '5', years: '10' })).toEqual({})
  })

  it('reports every invalid field', () => {
    const errors = validate({ principal: '', rate: '101', years: '2.5' })
    expect(errors.principal).toBeDefined()
    expect(errors.rate).toBeDefined()
    expect(errors.years).toBeDefined()
  })

  it('rejects out-of-range values', () => {
    const errors = validate({ principal: '0', rate: '5', years: '51' })
    expect(errors.principal).toMatch(/between/)
    expect(errors.years).toMatch(/between/)
  })

  it('rejects non-numeric rate', () => {
    expect(validate({ principal: '10', rate: 'x', years: '1' }).rate).toMatch(/number/)
  })
})
