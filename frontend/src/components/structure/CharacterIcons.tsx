import React from 'react'

interface IconProps {
  size?: number
}

export const CHARACTER_ACCENT = {
  dealer: '#C08A00',
  gambler: '#B43631',
  bandwagon: '#2e7d32',
  door: '#E65100',
  saver: '#D81B60',
  taxes: '#6A1B9A',
  oracle: '#3949AB',
  ownGoal: '#D84315',
} as const

const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`

/** Best transfer net — saw it coming. */
export const OracleIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M15 37 h18 l3.5 6 h-25 z" fill="#8d6e63" />
    <rect x="10" y="42" width="28" height="3.5" rx="1.75" fill="#6d4c41" />
    <circle cx="24" cy="21" r="16" fill="#3949AB" />
    <circle cx="24" cy="21" r="12.5" fill="#7986CB" opacity="0.55" />
    <ellipse cx="17.5" cy="13.5" rx="4.5" ry="2.6" fill="#fff" opacity="0.6" transform="rotate(-35 17.5 13.5)" />
    <path d={sparkle(28, 23, 5)} fill="#FFF59D" />
    <path d={sparkle(20, 28, 2.8)} fill="#FFF59D" />
    <path d={sparkle(31, 13, 2.2)} fill="#fff" />
  </svg>
)

const NET_X = [10, 14, 18, 22, 26, 30, 34, 38]
const NET_Y = [18, 22, 26, 30, 34]

/** Worst transfer net — put it in your own net. */
export const OwnGoalIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect x="2" y="39" width="44" height="3" rx="1.5" fill="#66bb6a" />
    <rect x="6" y="14" width="36" height="25" fill="rgba(144,164,174,0.18)" />
    {NET_X.map((x) => (
      <line key={`v${x}`} x1={x} y1="14" x2={x} y2="39" stroke="#90a4ae" strokeWidth="0.8" />
    ))}
    {NET_Y.map((y) => (
      <line key={`h${y}`} x1="6" y1={y} x2="42" y2={y} stroke="#90a4ae" strokeWidth="0.8" />
    ))}
    <path d="M5 40 V13 H43 V40" fill="none" stroke="#455a64" strokeWidth="4" strokeLinejoin="round" />
    <path d="M5 40 V13 H43 V40" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinejoin="round" />
    <circle cx="31" cy="32" r="6.5" fill="#ffffff" stroke="#263238" strokeWidth="1.3" />
    <path d="M31 29 l2.6 1.9 -1 3 h-3.2 l-1 -3 z" fill="#263238" />
    <rect x="1" y="2" width="19" height="11" rx="3.5" fill="#D84315" />
    <text x="10.5" y="10.6" fontSize="7.5" fontWeight="700" fill="#ffffff" textAnchor="middle" fontFamily="Arial, sans-serif">OG</text>
  </svg>
)

const WOOL: Array<[number, number, number]> = [
  [14, 17, 7.5],
  [24, 12, 8.5],
  [34, 17, 7.5],
  [10, 27, 7],
  [38, 27, 7],
  [15, 36, 7.5],
  [33, 36, 7.5],
  [24, 39, 7],
  [24, 25, 12],
]

export const SheepIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect x="16" y="40" width="3.5" height="7" rx="1.5" fill="#3a3a3a" />
    <rect x="28.5" y="40" width="3.5" height="7" rx="1.5" fill="#3a3a3a" />
    {WOOL.map(([cx, cy, r]) => (
      <circle key={`o${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#fff" stroke="#cfc8bb" strokeWidth="1.6" />
    ))}
    {WOOL.map(([cx, cy, r]) => (
      <circle key={`i${cx}-${cy}`} cx={cx} cy={cy} r={r - 0.8} fill="#fff" />
    ))}
    <ellipse cx="15" cy="24" rx="5" ry="2.4" fill="#3a3a3a" transform="rotate(-25 15 24)" />
    <ellipse cx="15.4" cy="24" rx="3" ry="1.2" fill="#f0b7c4" transform="rotate(-25 15.4 24)" />
    <ellipse cx="33" cy="24" rx="5" ry="2.4" fill="#3a3a3a" transform="rotate(25 33 24)" />
    <ellipse cx="32.6" cy="24" rx="3" ry="1.2" fill="#f0b7c4" transform="rotate(25 32.6 24)" />
    <ellipse cx="24" cy="28" rx="7" ry="8.5" fill="#3a3a3a" />
    <circle cx="21" cy="19.5" r="3.4" fill="#fff" />
    <circle cx="24" cy="18.5" r="3.8" fill="#fff" />
    <circle cx="27" cy="19.5" r="3.4" fill="#fff" />
    <circle cx="21.2" cy="26.5" r="1.9" fill="#fff" />
    <circle cx="26.8" cy="26.5" r="1.9" fill="#fff" />
    <circle cx="21.6" cy="26.9" r="1" fill="#1a1a1a" />
    <circle cx="27.2" cy="26.9" r="1" fill="#1a1a1a" />
    <ellipse cx="24" cy="33" rx="2" ry="1.1" fill="#5a5a5a" />
  </svg>
)

export const GafferIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect x="8" y="7" width="32" height="38" rx="4" fill="#8d6e63" />
    <rect x="11.5" y="12" width="25" height="30" rx="2" fill="#2e7d32" />
    <rect x="11.5" y="12" width="25" height="30" rx="2" fill="none" stroke="#fff" strokeWidth="1" opacity="0.7" />
    <line x1="11.5" y1="27" x2="36.5" y2="27" stroke="#fff" strokeWidth="1" opacity="0.7" />
    <circle cx="24" cy="27" r="3.5" fill="none" stroke="#fff" strokeWidth="1" opacity="0.7" />
    <rect x="17" y="4" width="14" height="7" rx="2" fill="#455a64" />
    <rect x="21" y="2.5" width="6" height="3.5" rx="1.5" fill="#455a64" />
    <circle cx="17.5" cy="34.5" r="2.6" fill="none" stroke="#fff" strokeWidth="1.8" />
    <path d="M28.5 15.5 l4 4 M32.5 15.5 l-4 4" stroke="#FFD54F" strokeWidth="1.9" strokeLinecap="round" />
    <path
      d="M19.5 32 Q 21 21 27.5 20"
      fill="none"
      stroke="#fff"
      strokeWidth="1.5"
      strokeDasharray="2.2 2"
      strokeLinecap="round"
    />
    <path d="M25.6 18.3 L28.3 19.9 L25.9 21.9" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Most transfers this GW — a briefcase stuffed with cash. */
export const WheelerDealerIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path d="M18 14 v-3.5 a2.5 2.5 0 0 1 2.5 -2.5 h7 a2.5 2.5 0 0 1 2.5 2.5 v3.5" fill="none" stroke="#4e342e" strokeWidth="2.6" />
    <rect x="11" y="11" width="15" height="9" rx="1.2" fill="#66bb6a" transform="rotate(-14 18 15)" />
    <rect x="21" y="10" width="15" height="9" rx="1.2" fill="#43a047" transform="rotate(12 28 14)" />
    <text x="28.5" y="17.5" fontSize="6" fontWeight="700" fill="#e8f5e9" textAnchor="middle" transform="rotate(12 28 14)" fontFamily="Arial, sans-serif">£</text>
    <rect x="5" y="15" width="38" height="27" rx="4" fill="#8d6e63" />
    <rect x="5" y="15" width="38" height="9" rx="4" fill="#795548" />
    <rect x="5" y="22" width="38" height="2" fill="#6d4c41" />
    <rect x="20" y="20" width="8" height="7" rx="1.5" fill="#FFC107" />
    <rect x="22.5" y="22.5" width="3" height="2" rx="0.6" fill="#8d6e63" />
  </svg>
)

/** Most transferred in — everyone jumping on the wagon. */
export const BandwagonIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <line x1="36" y1="22" x2="36" y2="5" stroke="#5d4037" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M36.6 5.5 L45 8.5 L36.6 11.5 Z" fill="#2e7d32" />
    <circle cx="13" cy="17" r="3.4" fill="#ffcc80" />
    <circle cx="21" cy="15.5" r="3.4" fill="#ffb74d" />
    <circle cx="29" cy="17" r="3.4" fill="#ffcc80" />
    <path d="M9 23 h24 v-3 a3 3 0 0 0 -3 -3 h-18 a3 3 0 0 0 -3 3 z" fill="#1e88e5" />
    <path d="M17 23 v-3.5 a4 4 0 0 1 8 0 v3.5 z" fill="#e53935" />
    <path d="M5 23 h38 l-3 12 h-32 z" fill="#FFB300" />
    <path d="M5 23 h38 l-0.8 3.2 h-36.4 z" fill="#FFA000" />
    <line x1="2" y1="27" x2="7" y2="29" stroke="#5d4037" strokeWidth="2" strokeLinecap="round" />
    <circle cx="14" cy="38" r="5.5" fill="#3e2723" />
    <circle cx="14" cy="38" r="2" fill="#bcaaa4" />
    <circle cx="34" cy="38" r="5.5" fill="#3e2723" />
    <circle cx="34" cy="38" r="2" fill="#bcaaa4" />
  </svg>
)

/** Most transferred out — an open door and an arrow on the way out. */
export const ShownTheDoorIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <rect x="8" y="5" width="22" height="39" rx="1.5" fill="#5d4037" />
    <rect x="11" y="8" width="16" height="36" fill="#263238" />
    <path d="M11 8 L22 11 V44 L11 44 Z" fill="#a1887f" />
    <path d="M11 8 L22 11 V44 L11 44 Z" fill="none" stroke="#8d6e63" strokeWidth="1" />
    <circle cx="19.5" cy="28" r="1.3" fill="#FFC107" />
    <rect x="4" y="43" width="30" height="2.5" rx="1" fill="#4e342e" />
    <path d="M27 26 H42" stroke="#B43631" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M36.5 20 L43 26 L36.5 32" fill="none" stroke="#B43631" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const PIPS: Record<number, Array<[number, number]>> = {
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
}

const Die: React.FC<{ x: number; y: number; angle: number; face: 4 | 6; fill: string; pip: string }> = ({
  x, y, angle, face, fill, pip,
}) => (
  <g transform={`rotate(${angle} ${x} ${y})`}>
    <rect x={x - 10} y={y - 10} width="20" height="20" rx="4.5" fill={fill} stroke="rgba(0,0,0,0.18)" strokeWidth="1" />
    {PIPS[face].map(([dx, dy]) => (
      <circle key={`${dx}${dy}`} cx={x + dx * 5} cy={y + dy * 5} r="1.9" fill={pip} />
    ))}
  </g>
)

/** Rolled a transfer — saving it for later. */
export const PiggyBankIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <circle cx="24.5" cy="8" r="5.5" fill="#FFC107" stroke="#F9A825" strokeWidth="1.2" />
    <text x="24.5" y="10.6" fontSize="7" fontWeight="700" fill="#8d6e00" textAnchor="middle" fontFamily="Arial, sans-serif">£</text>
    <rect x="12" y="34" width="5" height="9" rx="2" fill="#ec407a" />
    <rect x="31" y="34" width="5" height="9" rx="2" fill="#ec407a" />
    <path d="M7.5 27 q-4.5 -1 -3 -5 q1 -2 3 -0.5" fill="none" stroke="#ec407a" strokeWidth="1.8" strokeLinecap="round" />
    <ellipse cx="23" cy="28" rx="16" ry="11.5" fill="#f48fb1" />
    <path d="M13 19.5 L15.5 11.5 L21 17.5 Z" fill="#ec407a" />
    <ellipse cx="38.5" cy="29" rx="4" ry="4.8" fill="#f06292" />
    <circle cx="37.4" cy="28" r="0.9" fill="#ad1457" />
    <circle cx="39.6" cy="28" r="0.9" fill="#ad1457" />
    <circle cx="31.5" cy="23.5" r="1.6" fill="#3a3a3a" />
    <rect x="19.5" y="16.8" width="10" height="2.2" rx="1.1" fill="#ad1457" />
  </svg>
)

/** Points paid on hits across the league — the bill, stamped. */
export const TaxBillIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <path
      d="M10 4 h24 v39 l-3 -2.5 l-3 2.5 l-3 -2.5 l-3 2.5 l-3 -2.5 l-3 2.5 l-3 -2.5 l-3 2.5 Z"
      fill="#ffffff"
      stroke="#b0bec5"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <rect x="14" y="9" width="16" height="2.4" rx="1.2" fill="#6A1B9A" />
    <rect x="14" y="15" width="12" height="1.8" rx="0.9" fill="#b0bec5" />
    <rect x="14" y="19.5" width="14" height="1.8" rx="0.9" fill="#b0bec5" />
    <rect x="14" y="24" width="9" height="1.8" rx="0.9" fill="#b0bec5" />
    <g transform="rotate(-16 32 32)">
      <circle cx="32" cy="32" r="10" fill="rgba(180,54,49,0.1)" stroke="#B43631" strokeWidth="2.4" />
      <circle cx="32" cy="32" r="7" fill="none" stroke="#B43631" strokeWidth="0.9" />
      <rect x="27.5" y="30.6" width="9" height="2.8" rx="1.2" fill="#B43631" />
    </g>
  </svg>
)

/** Biggest points hit — rolled the dice on a -8. */
export const GamblerIcon: React.FC<IconProps> = ({ size = 44 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
    <ellipse cx="24" cy="43" rx="18" ry="2.5" fill="rgba(0,0,0,0.12)" />
    <Die x={16} y={29} angle={-14} face={6} fill="#ffffff" pip="#1a1a1a" />
    <Die x={32} y={20} angle={18} face={4} fill="#B43631" pip="#ffffff" />
  </svg>
)
