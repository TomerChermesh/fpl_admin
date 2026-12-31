import * as React from 'react'

/**
 * Solid icons in the app's own language (tab bar, Interest metrics).
 * Shapes fill with `currentColor`; inner details use `cut` (the surface colour behind the icon).
 */
export interface AppIconProps {
  size?: number
  /** Colour of the inner details: pass the surface behind the icon */
  cut?: string
  'aria-hidden'?: boolean
}

export const FPL_CAPTAIN_PURPLE = '#37003C'

/** The purple C badge from the pitch. `fill` overrides currentColor (purple when active). */
export const CaptainIcon: React.FC<AppIconProps & { fill?: string }> = ({ size = 24, cut = '#fff', fill, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <circle cx="13" cy="13" r="11" fill={fill ?? 'currentColor'} />
    <path d="M16.2 9.6a4.6 4.6 0 1 0 0 6.8" stroke={cut} strokeWidth="2.4" fill="none" strokeLinecap="round" />
  </svg>
)

/** Hexagon chip token, like the FPL chip icons */
export const ChipIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <path d="M13 2.5l9 5.2v10.6l-9 5.2-9-5.2V7.7z" fill="currentColor" />
    <circle cx="13" cy="13" r="4" fill={cut} />
  </svg>
)

export const TransferIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <rect x="2" y="2" width="22" height="22" rx="7" fill="currentColor" />
    <path
      d="M8 10h9.5l-2.5-2.5M18 16H8.5l2.5 2.5"
      stroke={cut}
      strokeWidth="2.2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

/** Mini pitch */
export const TemplateIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <rect x="3" y="2" width="20" height="22" rx="3.5" fill="currentColor" />
    <g stroke={cut} strokeWidth="1.7" fill="none">
      <path d="M3 13h20M9 2v4h8V2M9 24v-4h8v4" />
      <circle cx="13" cy="13" r="3" />
    </g>
  </svg>
)

/** Score meter: the gauge arc with a needle (the chosen design), centred in the box */
export const InterestIcon: React.FC<AppIconProps> = ({ size = 24, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <path d="M3 17.5a10 10 0 0 1 20 0" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M13 17.5l5-6" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="13" cy="17.5" r="2.8" fill="currentColor" />
  </svg>
)

/** Target, for differentials */
export const DifferentialIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <circle cx="13" cy="13" r="11" fill="currentColor" />
    <circle cx="13" cy="13" r="6.5" fill="none" stroke={cut} strokeWidth="2" />
    <circle cx="13" cy="13" r="2.4" fill={cut} />
  </svg>
)

/** Podium: the gameweek scores and the top three */
export const PodiumIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <path d="M9.5 6.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1V23h-7z" fill="currentColor" />
    <path d="M2 12.5a1 1 0 0 1 1-1h5.5V23H3a1 1 0 0 1-1-1z" fill="currentColor" />
    <path d="M17.5 15.5H23a1 1 0 0 1 1 1V22a1 1 0 0 1-1 1h-5.5z" fill="currentColor" />
    <path d="M13 9v6" stroke={cut} strokeWidth="2.2" strokeLinecap="round" />
    <path d="M11.8 10l1.2-1" stroke={cut} strokeWidth="2.2" strokeLinecap="round" />
  </svg>
)

/** Medal: the gameweek's awards (bench and transfer characters) */
export const AwardIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <path d="M6.5 2h4.5l3.2 7h-4.5zM19.5 2H15l-3.2 7h4.5z" fill="currentColor" />
    <circle cx="13" cy="16" r="8" fill="currentColor" />
    <path d="M13 11.6l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill={cut} />
  </svg>
)
