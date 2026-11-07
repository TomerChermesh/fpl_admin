import React from 'react'

interface IconProps {
  size?: number
}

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
