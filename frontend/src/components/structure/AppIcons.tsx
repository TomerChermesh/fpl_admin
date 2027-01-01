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

/* ---- Settings panel: same solid language, currentColor body with `cut` details ---- */

export const LeagueIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="currentColor" />
    <path d="M4.5 5H7v2.5A2.5 2.5 0 0 1 4.5 5zM19.5 5H17v2.5A2.5 2.5 0 0 0 19.5 5z" fill="currentColor" />
    <rect x="10.5" y="13" width="3" height="4" fill="currentColor" />
    <rect x="7.5" y="17" width="9" height="3.2" rx="1.2" fill="currentColor" />
    <path d="M10 7.2l2-1.5 2 1.5" stroke={cut} strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const GameweekIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill="currentColor" />
    <rect x="7" y="2.8" width="2.2" height="4.4" rx="1.1" fill="currentColor" />
    <rect x="14.8" y="2.8" width="2.2" height="4.4" rx="1.1" fill="currentColor" />
    <path d="M3.5 9.6h17" stroke={cut} strokeWidth="1.5" />
    <rect x="7" y="12.4" width="3" height="3" rx="0.8" fill={cut} />
    <rect x="13.5" y="12.4" width="3" height="3" rx="0.8" fill={cut} opacity="0.55" />
  </svg>
)

export const PreviewIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12z" fill="currentColor" />
    <circle cx="12" cy="12" r="3.6" fill={cut} />
    <circle cx="13.2" cy="10.9" r="1.1" fill="currentColor" />
  </svg>
)

export const SummaryIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <rect x="4.5" y="2.5" width="2.4" height="19" rx="1.2" fill="currentColor" />
    <path d="M6.9 3.5H20l-3.2 4.2L20 12H6.9z" fill="currentColor" />
    <path d="M9.5 5.6h2.8v2.2H9.5zM12.3 7.8h2.8V10h-2.8z" fill={cut} />
  </svg>
)

export const LeaveOutTeamsIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <path d="M8 3L3 6l2 4 2-1v11.5h10V9l2 1 2-4-5-3c-1 1.6-2.2 2.2-4 2.2S9 4.6 8 3z" fill="currentColor" />
    <path d="M9.4 11.4l5.2 5.2M14.6 11.4l-5.2 5.2" stroke={cut} strokeWidth="1.9" strokeLinecap="round" />
  </svg>
)

export const LeaveOutPlayersIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <circle cx="10" cy="7.8" r="4" fill="currentColor" />
    <path d="M2.8 20.5c0-4.1 3.2-6.4 7.2-6.4s7.2 2.3 7.2 6.4z" fill="currentColor" />
    <circle cx="18" cy="15.2" r="4.3" fill="#ff9b93" />
    <path d="M16.1 15.2h3.8" stroke={cut} strokeWidth="1.7" strokeLinecap="round" />
  </svg>
)

export const ShareImageIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <rect x="3.5" y="9" width="17" height="12" rx="3.5" fill="currentColor" />
    <path d="M12 2.8v10M8.6 6.2L12 2.8l3.4 3.4" stroke="currentColor" strokeWidth="2.3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12 9v4" stroke={cut} strokeWidth="2.1" strokeLinecap="round" />
  </svg>
)

export const InstallIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <rect x="6.5" y="2" width="11" height="20" rx="3.2" fill="currentColor" />
    <path d="M12 6.8v7M9 11l3 3 3-3" stroke={cut} strokeWidth="1.9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="10" y="18" width="4" height="1.4" rx="0.7" fill={cut} />
  </svg>
)

export const FeedbackIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <path d="M3.5 5.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H10l-4.5 4v-4h0a2 2 0 0 1-2-2z" fill="currentColor" />
    <circle cx="8.5" cy="10.2" r="1.35" fill={cut} />
    <circle cx="12" cy="10.2" r="1.35" fill={cut} />
    <circle cx="15.5" cy="10.2" r="1.35" fill={cut} />
  </svg>
)

export const ClearDataIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <path d="M14.5 2.5l-4 9.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M6 12h9.5l2 9H4z" fill="currentColor" />
    <path d="M8 15v4.5M11 15v4.5M14 15v4.5" stroke={cut} strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)

export const NotificationsIcon: React.FC<AppIconProps> = ({ size = 24, cut = '#fff', ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <path d="M12 2.8a1.6 1.6 0 0 1 1.6 1.6v.5a6 6 0 0 1 4.4 5.8v3.6l1.9 2.6a1 1 0 0 1-.8 1.6H4.9a1 1 0 0 1-.8-1.6L6 14.3v-3.6a6 6 0 0 1 4.4-5.8v-.5A1.6 1.6 0 0 1 12 2.8z" fill="currentColor" />
    <path d="M9.6 19.6a2.4 2.4 0 0 0 4.8 0z" fill="currentColor" />
    <path d="M9 10.6a3.2 3.2 0 0 1 2.2-2.9" stroke={cut} strokeWidth="1.3" strokeLinecap="round" fill="none" />
  </svg>
)
