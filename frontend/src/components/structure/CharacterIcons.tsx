import React from 'react'

interface IconProps {
  size?: number
}

/**
 * Character accents. Teal is the app's own colour; a hue only where it carries meaning
 * (green = gained / brought in, orange = sold, red = lost points).
 */
export const CHARACTER_ACCENT = {
  dealer: '#2a8f94',
  gambler: '#2a8f94',
  bandwagon: '#2e8b57',
  door: '#d9572b',
  saver: '#2a8f94',
  taxes: '#2a8f94',
  oracle: '#2e8b57',
  ownGoal: '#B43631',
  gaffer: '#2e8b57',
  sheep: '#B43631',
} as const

/*
 * One illustration style for every character: flat shapes in the app palette
 * (dark teal, teal, light teal, white) with a single accent, 2.2px dark-teal outlines.
 */
const DT = '#00333A' // dark teal (app bar)
const DT2 = '#0e4d56' // dark teal, lit side
const T = '#31afb4' // moonstone
const TL = '#7fd0d3' // light teal
const TD = '#22959a' // teal, shaded side
const GOLD = '#f2b33d'
const GREEN = '#2e8b57'
const ORANGE = '#d9572b'
const RED = '#B43631'

const Svg: React.FC<{ size: number; children: React.ReactNode }> = ({ size, children }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    {children}
  </svg>
)

const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`

/** Best transfer net — saw it coming. */
export const OracleIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <path d="M15 36h18l3.5 6.5h-25z" fill={DT} />
    <rect x="10" y="41" width="28" height="4" rx="2" fill={DT2} />
    <circle cx="24" cy="21" r="15" fill={T} />
    <path d="M24 6a15 15 0 0 1 0 30a12 15 0 0 0 0-30z" fill={TD} />
    <ellipse cx="18" cy="14" rx="4.5" ry="2.6" fill="#fff" opacity="0.7" transform="rotate(-35 18 14)" />
    <path d={sparkle(28, 23, 5)} fill={GREEN} />
    <path d={sparkle(20, 28, 2.8)} fill="#fff" />
    <path d={sparkle(31, 13, 2.2)} fill="#fff" />
  </Svg>
)

/** Worst transfer net — put it in your own net. */
export const OwnGoalIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <path d="M6 40V14h36v26" fill="none" stroke={DT} strokeWidth="3" strokeLinejoin="round" />
    <g stroke={TL} strokeWidth="1.2">
      {[12, 18, 24, 30, 36].map((x) => <line key={x} x1={x} y1="16" x2={x} y2="40" />)}
      {[21, 27, 33].map((y) => <line key={y} x1="8" y1={y} x2="40" y2={y} />)}
    </g>
    <path d="M3 41h42" stroke={DT} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="24" cy="31" r="6.5" fill="#fff" stroke={DT} strokeWidth="2.2" />
    <path d="M24 27.5l3 2.2-1.1 3.5h-3.8l-1.1-3.5z" fill={DT} />
    <path d="M39 6l-8 8m0-5.5V14h5.5" stroke={RED} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
)

/** Most points left on the bench — followed the flock. */
export const SheepIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <rect x="4" y="36" width="40" height="4" rx="2" fill={DT} />
    <rect x="8" y="40" width="3.5" height="5" rx="1" fill={DT} />
    <rect x="36.5" y="40" width="3.5" height="5" rx="1" fill={DT} />
    <g fill="#fff" stroke={DT} strokeWidth="2">
      <circle cx="16" cy="24" r="6" />
      <circle cx="23" cy="20" r="6.5" />
      <circle cx="30" cy="24" r="6" />
      <circle cx="22" cy="28" r="6.5" />
    </g>
    <ellipse cx="34.5" cy="21" rx="5" ry="6" fill={DT2} />
    <circle cx="36" cy="20" r="1.2" fill="#fff" />
    <path d="M31 16.5l-3-2" stroke={DT2} strokeWidth="2.6" strokeLinecap="round" />
    <rect x="17" y="32" width="3" height="5" rx="1" fill={DT} />
    <rect x="26" y="32" width="3" height="5" rx="1" fill={DT} />
    <circle cx="10" cy="11" r="4.5" fill={RED} />
    <text x="10" y="13.6" fontSize="7" fontWeight="700" fill="#fff" textAnchor="middle" fontFamily="Arial, sans-serif">!</text>
  </Svg>
)

/** Best bench call — the manager with the tactics board. */
export const GafferIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <rect x="8" y="7" width="32" height="38" rx="4" fill={DT} />
    <rect x="11.5" y="12" width="25" height="30" rx="2" fill={T} />
    <rect x="11.5" y="12" width="12.5" height="30" fill={TD} />
    <g stroke="#fff" strokeWidth="1.1" fill="none" opacity="0.85">
      <rect x="11.5" y="12" width="25" height="30" rx="2" />
      <line x1="11.5" y1="27" x2="36.5" y2="27" />
      <circle cx="24" cy="27" r="3.5" />
    </g>
    <rect x="17" y="4" width="14" height="7" rx="2" fill={DT2} />
    <circle cx="17.5" cy="34.5" r="2.6" fill="none" stroke="#fff" strokeWidth="1.8" />
    <path d="M28.5 15.5l4 4m0-4l-4 4" stroke={GOLD} strokeWidth="1.9" strokeLinecap="round" />
    <path d="M19.5 32Q21 21 27.5 20" fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="2.2 2" strokeLinecap="round" />
    <path d="M25.6 18.3l2.7 1.6-2.4 2" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="38" cy="38" r="6" fill={GREEN} />
    <path d="M35.3 38.2l1.8 1.8 3.6-3.8" stroke="#fff" strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
)

/** Most transfers this GW — a briefcase stuffed with cash. */
export const WheelerDealerIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <path d="M18 14v-3.5a2.5 2.5 0 0 1 2.5-2.5h7a2.5 2.5 0 0 1 2.5 2.5V14" fill="none" stroke={DT} strokeWidth="2.6" />
    <rect x="11" y="11" width="15" height="9" rx="1.2" fill={TL} transform="rotate(-14 18 15)" />
    <rect x="21" y="10" width="15" height="9" rx="1.2" fill={T} transform="rotate(12 28 14)" />
    <text x="28.5" y="17.5" fontSize="6" fontWeight="700" fill="#fff" textAnchor="middle" transform="rotate(12 28 14)" fontFamily="Arial, sans-serif">£</text>
    <rect x="5" y="15" width="38" height="27" rx="4" fill={DT} />
    <rect x="5" y="15" width="38" height="9" rx="4" fill={DT2} />
    <rect x="5" y="22" width="38" height="2" fill={DT} />
    <rect x="20" y="20" width="8" height="7" rx="1.5" fill={GOLD} />
    <rect x="22.5" y="22.5" width="3" height="2" rx="0.6" fill={DT} />
  </Svg>
)

/** Most transferred in — everyone jumping on the wagon. */
export const BandwagonIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <line x1="36" y1="22" x2="36" y2="5" stroke={DT} strokeWidth="2" strokeLinecap="round" />
    <path d="M36.6 5.5L45 8.5l-8.4 3z" fill={GREEN} />
    <circle cx="13" cy="17" r="3.6" fill={TL} />
    <circle cx="21" cy="15.5" r="3.6" fill={GOLD} />
    <circle cx="29" cy="17" r="3.6" fill={T} />
    <path d="M5 22h38l-3 12H8z" fill={DT} />
    <path d="M5 22h38l-0.8 3.2H5.8z" fill={DT2} />
    <line x1="2" y1="26" x2="7" y2="28" stroke={DT} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="14" cy="37" r="5.5" fill="#fff" stroke={DT} strokeWidth="2.4" />
    <circle cx="14" cy="37" r="1.8" fill={DT} />
    <circle cx="34" cy="37" r="5.5" fill="#fff" stroke={DT} strokeWidth="2.4" />
    <circle cx="34" cy="37" r="1.8" fill={DT} />
  </Svg>
)

/** Most transferred out — an open door and an arrow on the way out. */
export const ShownTheDoorIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <rect x="8" y="5" width="22" height="39" rx="1.5" fill={DT} />
    <rect x="11" y="8" width="16" height="36" fill={DT2} />
    <path d="M11 8l11 3v33H11z" fill={T} />
    <path d="M11 8l5.5 1.5v34.5H11z" fill={TD} />
    <circle cx="19.5" cy="28" r="1.4" fill={GOLD} />
    <rect x="4" y="43" width="30" height="2.6" rx="1.3" fill={DT} />
    <path d="M28 26h14" stroke={ORANGE} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M36.5 20l6.5 6-6.5 6" fill="none" stroke={ORANGE} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
)

/** Rolled a transfer — saving it for later. */
export const PiggyBankIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <circle cx="24.5" cy="8" r="5.5" fill={GOLD} />
    <text x="24.5" y="10.6" fontSize="7" fontWeight="700" fill={DT} textAnchor="middle" fontFamily="Arial, sans-serif">£</text>
    <rect x="12" y="34" width="5" height="9" rx="2" fill={TD} />
    <rect x="31" y="34" width="5" height="9" rx="2" fill={TD} />
    <path d="M7.5 27q-4.5-1-3-5q1-2 3-.5" fill="none" stroke={TD} strokeWidth="1.9" strokeLinecap="round" />
    <ellipse cx="23" cy="28" rx="16" ry="11.5" fill={T} />
    <ellipse cx="19" cy="24" rx="8" ry="4" fill={TL} opacity="0.8" />
    <path d="M13 19.5l2.5-8 5.5 6z" fill={TD} />
    <ellipse cx="38.5" cy="29" rx="4" ry="4.8" fill={TD} />
    <circle cx="37.4" cy="28" r="0.9" fill={DT} />
    <circle cx="39.6" cy="28" r="0.9" fill={DT} />
    <circle cx="31.5" cy="23.5" r="1.6" fill={DT} />
    <rect x="19.5" y="16.8" width="10" height="2.2" rx="1.1" fill={DT} />
  </Svg>
)

/** Points paid on hits across the league — the bill, stamped. */
export const TaxBillIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <path
      d="M10 4h24v39l-3-2.5-3 2.5-3-2.5-3 2.5-3-2.5-3 2.5-3-2.5-3 2.5z"
      fill="#fff"
      stroke={DT}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <rect x="14" y="9" width="16" height="2.6" rx="1.3" fill={DT} />
    <rect x="14" y="15" width="12" height="2" rx="1" fill={TL} />
    <rect x="14" y="19.5" width="14" height="2" rx="1" fill={TL} />
    <rect x="14" y="24" width="9" height="2" rx="1" fill={TL} />
    <g transform="rotate(-16 32 32)">
      <circle cx="32" cy="32" r="10" fill="#fff" stroke={RED} strokeWidth="2.4" />
      <circle cx="32" cy="32" r="7" fill="none" stroke={RED} strokeWidth="0.9" />
      <rect x="27.5" y="30.6" width="9" height="2.8" rx="1.2" fill={RED} />
    </g>
  </Svg>
)

const PIPS: Record<number, Array<[number, number]>> = {
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}

const Die: React.FC<{ x: number; y: number; angle: number; face: 4 | 6; fill: string; pip: string }> = ({
  x, y, angle, face, fill, pip,
}) => (
  <g transform={`rotate(${angle} ${x} ${y})`}>
    <rect x={x - 10} y={y - 10} width="20" height="20" rx="4.5" fill={fill} stroke={DT} strokeWidth="2" />
    {PIPS[face].map(([dx, dy]) => (
      <circle key={`${dx}${dy}`} cx={x + dx * 5} cy={y + dy * 5} r="1.9" fill={pip} />
    ))}
  </g>
)

/** Biggest points hit — rolled the dice on a -8. */
export const GamblerIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <Svg size={size}>
    <ellipse cx="24" cy="43" rx="17" ry="2.5" fill={DT} opacity="0.15" />
    <Die x={16} y={29} angle={-14} face={6} fill="#fff" pip={DT} />
    <Die x={32} y={20} angle={18} face={4} fill={T} pip="#fff" />
  </Svg>
)
