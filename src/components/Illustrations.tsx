/** Decorative SVG artwork. Everything here is aria-hidden: it carries no data. */

interface CoinStackProps {
  x: number
  baseY: number
  count: number
  radius?: number
}

const COIN_THICKNESS = 9

function CoinStack({ x, baseY, count, radius = 30 }: CoinStackProps) {
  const ry = radius * 0.36
  return (
    <g>
      <ellipse cx={x} cy={baseY + COIN_THICKNESS + 6} rx={radius * 1.15} ry={ry * 1.1} fill="#0b0a2e" opacity={0.35} />
      {Array.from({ length: count }, (_, i) => {
        const cy = baseY - i * COIN_THICKNESS
        return (
          <g key={i}>
            <path
              d={`M${x - radius},${cy} L${x - radius},${cy + COIN_THICKNESS} A${radius},${ry} 0 0 0 ${x + radius},${cy + COIN_THICKNESS} L${x + radius},${cy} Z`}
              fill="url(#coinSide)"
            />
            <ellipse cx={x} cy={cy} rx={radius} ry={ry} fill="url(#coinTop)" stroke="#b45309" strokeWidth={1} />
            {i === count - 1 && (
              <ellipse cx={x} cy={cy} rx={radius * 0.62} ry={ry * 0.62} fill="none" stroke="#fde68a" strokeWidth={2} />
            )}
          </g>
        )
      })}
    </g>
  )
}

export function HeroIllustration() {
  const stacks = [
    { x: 70, count: 3 },
    { x: 150, count: 6 },
    { x: 230, count: 9 },
    { x: 310, count: 13 },
  ]
  const baseY = 230
  const tops = stacks.map((s) => ({ x: s.x, y: baseY - (s.count - 1) * COIN_THICKNESS - 40 }))
  const arrowPath = tops.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ')
  const last = tops[tops.length - 1]

  return (
    <svg className="hero-art" viewBox="0 0 380 280" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="coinTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="45%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id="coinSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#92400e" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
        <linearGradient id="arrowGrad" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#6ee7b7" />
          <stop offset="100%" stopColor="#34d399" />
        </linearGradient>
        <linearGradient id="platform" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#6366f1" stopOpacity={0.55} />
          <stop offset="100%" stopColor="#312e81" stopOpacity={0.2} />
        </linearGradient>
      </defs>
      <path d="M20,250 L190,205 L360,250 L190,295 Z" fill="url(#platform)" />
      {stacks.map((s) => (
        <CoinStack key={s.x} x={s.x} baseY={baseY} count={s.count} />
      ))}
      <path d={arrowPath} fill="none" stroke="url(#arrowGrad)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={`M${last.x - 16},${last.y + 2} L${last.x + 6},${last.y - 14} L${last.x + 2},${last.y + 12} Z`}
        fill="#34d399"
      />
      <g className="float">
        <rect x={16} y={20} width={150} height={58} rx={14} fill="#ffffff" opacity={0.96} />
        <text x={32} y={44} fontSize={12} fill="#4338ca" fontWeight={600}>Monthly</text>
        <text x={32} y={65} fontSize={16} fill="#111827" fontWeight={800}>compounding</text>
      </g>
    </svg>
  )
}

export type StatIconKind = 'payment' | 'principal' | 'interest' | 'total'

const ICON_COLORS: Record<StatIconKind, [string, string]> = {
  payment: ['#a5b4fc', '#4338ca'],
  principal: ['#93c5fd', '#1d4ed8'],
  interest: ['#fdba74', '#c2410c'],
  total: ['#6ee7b7', '#047857'],
}

/** White glyphs drawn as shapes so they never depend on font support. */
function Glyph({ kind }: { kind: StatIconKind }) {
  switch (kind) {
    case 'payment':
      return (
        <g fill="#fff">
          <rect x={14} y={14} width={20} height={17} rx={3} opacity={0.95} />
          <rect x={14} y={14} width={20} height={5} rx={2} fill="#312e81" opacity={0.45} />
          <rect x={18} y={11} width={3} height={6} rx={1.5} />
          <rect x={27} y={11} width={3} height={6} rx={1.5} />
        </g>
      )
    case 'principal':
      return (
        <g fill="#fff">
          <path d="M12,19 L24,11 L36,19 Z" />
          <rect x={15} y={21} width={4} height={9} />
          <rect x={22} y={21} width={4} height={9} />
          <rect x={29} y={21} width={4} height={9} />
          <rect x={12} y={31} width={24} height={3} rx={1} />
        </g>
      )
    case 'interest':
      return (
        <text x={24} y={29} textAnchor="middle" fontSize={20} fontWeight={800} fill="#fff">%</text>
      )
    case 'total':
      return <path d="M16,13 H32 V17 H22 L28,22 L22,27 H32 V31 H16 V28 L22,22 L16,16 Z" fill="#fff" />
  }
}

/** Glossy sphere badge for a summary card. */
export function StatIcon({ kind }: { kind: StatIconKind }) {
  const [light, dark] = ICON_COLORS[kind]
  const id = `orb-${kind}`
  return (
    <svg className="stat-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor={light} />
          <stop offset="100%" stopColor={dark} />
        </radialGradient>
      </defs>
      <ellipse cx={24} cy={44} rx={14} ry={3} fill="#000" opacity={0.15} />
      <circle cx={24} cy={22} r={19} fill={`url(#${id})`} />
      <Glyph kind={kind} />
    </svg>
  )
}
