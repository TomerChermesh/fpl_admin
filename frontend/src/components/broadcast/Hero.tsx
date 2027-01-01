import * as React from 'react'
import { Box, Typography } from '@mui/material'
import { captionSx, textShadow } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { riseSx, swingSx } from 'components/broadcast/motion'

interface Props {
  /** Big picture on the left: a shirt, two shirts, a gauge */
  visual?: React.ReactNode
  caption: React.ReactNode
  title?: React.ReactNode
  /** The headline number */
  big: React.ReactNode
  bigColor?: string
  sub?: React.ReactNode
  /** Larger type on desktop and in the export */
  size?: 'sm' | 'lg'
}

/** The one big fact of a section, TV-graphics style */
const Hero: React.FC<Props> = ({ visual, caption, title, big, bigColor = '#fff', sub, size = 'sm' }) => {
  const still = useBroadcastStatic()
  const lg = size === 'lg'
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: lg ? 2.75 : 1.75, color: '#fff', minWidth: 0 }}>
      {visual ? (
        <Box sx={{ flexShrink: 0, filter: 'drop-shadow(0 10px 18px rgba(0,40,46,.4))', ...swingSx(80, still) }}>{visual}</Box>
      ) : null}
      <Box sx={{ minWidth: 0, textShadow, ...riseSx(180, still) }}>
        <Typography sx={captionSx}>{caption}</Typography>
        {title ? (
          <Typography
            sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: lg ? '2.1rem' : '1.7rem', lineHeight: 1.05, overflowWrap: 'anywhere' }}
          >
            {title}
          </Typography>
        ) : null}
        <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: lg ? '4.6rem' : '3.8rem', lineHeight: 0.98, color: bigColor }}>
          {big}
        </Typography>
        {sub ? (
          <Typography component="div" sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', opacity: 0.9, mt: 0.25 }}>
            {sub}
          </Typography>
        ) : null}
      </Box>
    </Box>
  )
}

export default Hero
