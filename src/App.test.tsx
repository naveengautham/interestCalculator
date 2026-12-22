import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'

describe('App', () => {
  it('shows loan results with default values', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /interest & loan calculator/i })).toBeInTheDocument()
    expect(screen.getByText('Monthly payment')).toBeInTheDocument()
    expect(screen.getAllByRole('img').length).toBe(3)
  })

  it('updates results when the amount changes', async () => {
    const user = userEvent.setup()
    render(<App />)
    const amount = screen.getByLabelText('Loan amount')
    await user.clear(amount)
    await user.type(amount, '1200')
    await user.clear(screen.getByLabelText('Interest rate per year'))
    await user.type(screen.getByLabelText('Interest rate per year'), '0')
    await user.clear(screen.getByLabelText('Term'))
    await user.type(screen.getByLabelText('Term'), '1')
    expect(screen.getByText('Amount borrowed').nextSibling).toHaveTextContent('$1,200')
    expect(screen.getByText('Monthly payment').nextSibling).toHaveTextContent('$100')
  })

  it('shows an accessible error and hides results for invalid input', async () => {
    const user = userEvent.setup()
    render(<App />)
    const amount = screen.getByLabelText('Loan amount')
    await user.clear(amount)
    expect(amount).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('alert')).toHaveTextContent(/enter the amount/i)
    expect(screen.getByText(/fix the highlighted fields/i)).toBeInTheDocument()
    expect(screen.queryByText('Monthly payment')).not.toBeInTheDocument()
  })

  it('switches to investment mode', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('radio', { name: /investment growth/i }))
    expect(screen.getByLabelText('Starting amount')).toBeInTheDocument()
    expect(screen.getByText('Final value')).toBeInTheDocument()
    expect(screen.queryByText('Monthly payment')).not.toBeInTheDocument()
  })

  it('changes currency', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.selectOptions(screen.getByLabelText('Currency'), 'GBP')
    expect(screen.getByText('Amount borrowed').nextSibling).toHaveTextContent('£250,000')
  })

  it('lists the yearly table rows', () => {
    render(<App />)
    expect(screen.getAllByRole('row')).toHaveLength(16)
  })
})
