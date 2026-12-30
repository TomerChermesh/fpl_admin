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

/** Score meter: a solid dial face (open at the bottom) with a needle, same size as the other round icons */
export const InterestIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" {...rest}>
    <circle cx="13" cy="13" r="11" fill="currentColor" />
    <path d="M13 14.5L6.5 25h13z" fill={cut} />
    <path d="M13 14.5l4.6-5.4" stroke={cut} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="13" cy="14.5" r="2.2" fill={cut} />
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
