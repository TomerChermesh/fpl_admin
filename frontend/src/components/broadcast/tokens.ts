/**
 * Broadcast style: the report sits straight on the teal pitch background, like TV match graphics.
 * White type, dark see-through "glass" strips, one bright accent per meaning.
 */
export const GLASS = 'rgba(0,40,46,0.55)'
export const GLASS_STRONG = 'rgba(0,40,46,0.72)'
export const GLASS_RED = 'rgba(120,20,20,0.55)'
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
