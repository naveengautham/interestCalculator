import { render } from '@testing-library/react'
import { make3DBar } from './chart3d'

const Bar = make3DBar('principal')

describe('make3DBar', () => {
  it('draws front, top and side faces with the true value height on the front', () => {
    const { container } = render(
      <svg>
        <Bar x={10} y={20} width={30} height={100} />
      </svg>,
    )
    const front = container.querySelector('rect')
    expect(front).toHaveAttribute('height', '100')
    expect(front).toHaveAttribute('fill', 'url(#grad-principal)')
    expect(container.querySelectorAll('path')).toHaveLength(2)
  })

  it.each([
    { width: 30, height: 0 },
    { width: 0, height: 50 },
    { width: 30, height: -5 },
  ])('draws nothing for empty bars (%o)', (size) => {
    const { container } = render(
      <svg>
        <Bar x={0} y={0} {...size} />
      </svg>,
    )
    expect(container.querySelector('g')).toBeNull()
  })

  it('uses defaults when Recharts omits geometry', () => {
    const { container } = render(<svg><Bar /></svg>)
    expect(container.querySelector('g')).toBeNull()
  })
})
