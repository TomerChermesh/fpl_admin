/**
 * Broadcast style: the report sits straight on the teal pitch background, like TV match graphics.
 * White type, dark see-through "glass" strips, one bright accent per meaning.
 */
/**
 * Surfaces are the negative of the background: dark glass on the light teal pitch,
 * light glass on the dark pitch. Values live in CSS variables set per mode (theme body, export root).
 */
export const GLASS = 'var(--bc-glass)'
export const GLASS_STRONG = 'var(--bc-glass-strong)'
export const GLASS_RED = 'var(--bc-glass-red)'
/** Solid block: podium winner, template points tab */
export const SOLID = 'var(--bc-solid)'
/** Empty shape behind the chip liquid */
export const SHAPE = 'var(--bc-shape)'

export const broadcastVars = (isDark: boolean): Record<string, string> =>
  isDark
    ? {
        '--bc-glass': 'rgba(166,240,242,0.13)',
        '--bc-glass-strong': 'rgba(166,240,242,0.22)',
        '--bc-glass-red': 'rgba(255,120,110,0.24)',
        '--bc-solid': 'rgba(166,240,242,0.28)',
        '--bc-shape': 'rgba(166,240,242,0.12)',
      }
    : {
        '--bc-glass': 'rgba(0,40,46,0.55)',
        '--bc-glass-strong': 'rgba(0,40,46,0.72)',
        '--bc-glass-red': 'rgba(120,20,20,0.55)',
        '--bc-solid': '#00333A',
        '--bc-shape': 'rgba(0,40,46,0.45)',
      }
export const MINT = '#a6f0f2'
export const UP = '#9ff0b4'
export const DOWN = '#ff9b93'
export const AMBER = '#ffe08a'
export const ORANGE_SOFT = '#ffb59c'
export const GOLD = '#f6dc86'
export const FPL_PURPLE = '#37003C'

export const textShadow = '0 2px 10px rgba(0,40,46,0.35)'

/** Small spaced capitals above a headline */
export const captionSx = {
  fontFamily: 'PremierLeagueBold',
  fontSize: '0.72rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  color: 'rgba(255,255,255,0.8)',
  lineHeight: 1.3,
} as const

/** Points colour on the pitch: green for a good haul, amber for middling, red for a blank */
export const pointsTone = (points: number) => (points >= 8 ? UP : points >= 5 ? AMBER : DOWN)
