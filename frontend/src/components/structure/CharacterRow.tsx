import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { lighten } from '@mui/material/styles'
import StatTile from 'components/structure/StatTile'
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
import { readableAccent, smallLabelSx } from 'constants/theme'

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

/** One "character" of the gameweek (The Sheep, The Gambler, …): icon, who, and the number that earned it. */
const CharacterRow: React.FC<Props> = ({
  icon,
  label,
  accent,
  title,
  subtitle,
  value,
  valueLabel,
  valueColor,
  subtitleLines = 1,
}) => {
  const isDark = useTheme().palette.mode === 'dark'
  return (
  <StatTile
    className='character-row'
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      px: 1.25,
      py: 1.25,
      minWidth: 0,
      border: '1px solid',
      borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,34,41,0.08)',
    }}
  >
    {/* The illustration sits on a light tint of its accent, in both modes, so its dark-teal lines always read */}
    <Box
      className='character-row-icon'
      sx={{
        flexShrink: 0,
        width: 44,
        height: 44,
        borderRadius: '12px',
        '& svg': { width: 34, height: 34 },
        bgcolor: lighten(accent, 0.87),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {icon}
    </Box>
    <Box sx={{ flex: 1, minWidth: 0 }}>
      <Typography
        sx={{ ...smallLabelSx, fontSize: '0.75rem', color: readableAccent(accent, isDark) }}
      >
        {label}
      </Typography>
      <Typography
        component="div"
        sx={{
          fontFamily: 'PremierLeagueBold',
          fontSize: '0.95rem',
          lineHeight: 1.2,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </Typography>
      {subtitle ? (
        <Typography
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: '0.78rem',
            opacity: 0.7,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            ...(subtitleLines > 1
              ? { display: '-webkit-box', WebkitLineClamp: subtitleLines, WebkitBoxOrient: 'vertical', lineHeight: 1.3 }
              : { whiteSpace: 'nowrap' }),
          }}
        >
          {subtitle}
        </Typography>
      ) : null}
    </Box>
    <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '1.5rem', lineHeight: 1, color: valueColor }}>
        {animatedValue(value)}
      </Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.72rem', opacity: 0.7 }}>{valueLabel}</Typography>
    </Box>
  </StatTile>
  )
}

/** Phone: character rows as one list split by hairlines, inside their card */
export const characterListSx = {
  '& .character-row': {
    py: 1,
    px: 0,
    gap: 1.5,
    bgcolor: 'transparent',
    border: 0,
    borderRadius: 0,
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
  '& .character-row-icon': { width: 46, height: 46, borderRadius: '12px' },
  '& .character-row-icon svg': { width: 36, height: 36 },
  '& .character-row .MuiTypography-root': { lineHeight: 1.25 },
} as const

export default CharacterRow
