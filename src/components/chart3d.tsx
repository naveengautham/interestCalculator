/** Shared colors, gradients and 3D shapes for the charts. */

export const COLORS = {
  principal: { light: '#818cf8', base: '#4f46e5', side: '#3730a3', top: '#a5b4fc' },
  interest: { light: '#fb923c', base: '#c2410c', side: '#9a3412', top: '#fdba74' },
} as const

export type SeriesKey = keyof typeof COLORS

/** Gradient definitions referenced by url(#...) from every chart on the page. */
export function ChartDefs() {
  return (
    <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        {(Object.keys(COLORS) as SeriesKey[]).map((key) => (
          <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={COLORS[key].light} />
            <stop offset="100%" stopColor={COLORS[key].base} />
          </linearGradient>
        ))}
        <linearGradient id="grad-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#6366f1" stopOpacity={0.03} />
        </linearGradient>
      </defs>
    </svg>
  )
}

const DEPTH = 8

interface BarShapeProps {
  x?: number
  y?: number
  width?: number
  height?: number
}

/**
 * Draws a bar as a box: a flat front face (its height is the true value),
 * plus a top and right face for depth.
 */
export function make3DBar(series: SeriesKey) {
  const c = COLORS[series]
  return function Bar3D({ x = 0, y = 0, width = 0, height = 0 }: BarShapeProps) {
    if (width <= 0 || height <= 0) return null
    const d = Math.min(DEPTH, width * 0.4)
    return (
      <g>
        <path d={`M${x + width},${y} L${x + width + d},${y - d} L${x + width + d},${y + height - d} L${x + width},${y + height} Z`} fill={c.side} />
        <path d={`M${x},${y} L${x + d},${y - d} L${x + width + d},${y - d} L${x + width},${y} Z`} fill={c.top} />
        <rect x={x} y={y} width={width} height={height} fill={`url(#grad-${series})`} />
      </g>
    )
  }
}
