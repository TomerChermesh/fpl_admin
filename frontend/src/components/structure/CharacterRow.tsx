import React from 'react'
import { Box } from '@mui/material'
import { lighten } from '@mui/material/styles'
import Strip from 'components/broadcast/Strip'
import CountUp from 'components/structure/CountUp'

/** Numbers ("21", "+20", "-17") run up when the row appears; anything else shows as is */
const animatedValue = (value: React.ReactNode): React.ReactNode => {
  const text = typeof value === 'number' ? String(value) : typeof value === 'string' ? value : null
  const match = text?.match(/^([+-]?)(\d+)$/)
  if (!match) return value
  return (
    <>
      {match[1]}
      <CountUp value={Number(match[2])} />
    </>
  )
}

interface Props {
  icon: React.ReactNode
  label: string
  accent: string
  title: React.ReactNode
  subtitle?: React.ReactNode
  value: React.ReactNode
  valueLabel: string
  valueColor?: string
  /** Lines the subtitle may wrap onto before it is clamped with an ellipsis */
  subtitleLines?: number
}

/** Accent colours tuned for the dark glass strip */
const onGlass = (accent: string): string => {
  const a = accent.toLowerCase()
  if (a === '#2e8b57') return '#9ff0b4'
  if (a === '#d9572b') return '#ffb59c'
  if (a === '#b43631') return '#ff9b93'
  return '#a6f0f2'
}

/** One "character" of the gameweek (The Sheep, The Gambler, …) as a broadcast strip: illustration, who, and the number that earned it. */
const CharacterRow: React.FC<Props & { index?: number }> = ({
  icon,
  label,
  accent,
  title,
  subtitle,
  value,
  valueLabel,
  valueColor,
  index = 0,
}) => (
  <Box className="character-row" sx={{ minWidth: 0 }}>
    <Strip
      index={index}
      lead={
        <Box
          className="character-row-icon"
          sx={{
            width: 46,
            height: 46,
            borderRadius: '12px',
            bgcolor: lighten(accent, 0.87),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& svg': { width: 36, height: 36 },
          }}
        >
          {icon}
        </Box>
      }
      label={label}
      labelColor={onGlass(accent)}
      title={title}
      sub={subtitle}
      value={animatedValue(value)}
      valueColor={valueColor ? onGlass(valueColor) : '#fff'}
      valueSub={valueLabel}
    />
  </Box>
)

/** Phone: character rows as one list split by hairlines, inside their card */
/** Character strips stacked with a small gap (kept for callers that spread it) */
export const characterListSx = {
  '& .character-row + .character-row': { mt: 0.75 },
} as const

export default CharacterRow
