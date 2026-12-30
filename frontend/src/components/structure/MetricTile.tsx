import React from 'react'
import { Box, Typography, LinearProgress } from '@mui/material'
import { alpha } from '@mui/material/styles'
import type { IconType } from 'react-icons'
import StatTile from 'components/structure/StatTile'
import { useCountUp, useGrowFromZero } from 'utils/useCountUp'

interface Props {
  label: string
  value: number
  color: string
  icon: IconType | React.FC<{ size?: number; 'aria-hidden'?: boolean }>
}

/** Tile version of MetricRow for the phone's Interest tab: same numbers, more room. */
const MetricTile: React.FC<Props> = ({ label, value, color, icon: Icon }) => {
  // Numbers run up and the bar fills to its place when the tab opens
  const shown = Math.round(useCountUp(value * 10))
  const bar = useGrowFromZero(value * 10)
  return (
  <StatTile
    sx={{
      p: 1.75,
      minHeight: 'clamp(128px, calc((100dvh - 560px) / 2), 180px)',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      gap: 1,
      minWidth: 0,
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <Box
        sx={{
          flexShrink: 0,
          width: 32,
          height: 32,
          borderRadius: '50%',
          display: 'grid',
          placeItems: 'center',
          bgcolor: alpha(color, 0.14),
          color,
        }}
      >
        <Icon size={18} aria-hidden />
      </Box>
      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.8rem', opacity: 0.75, lineHeight: 1.25 }}>
        {label}
      </Typography>
    </Box>
    <Box>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '2rem', lineHeight: 1, color }}>
        {shown}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={bar}
        sx={{
          mt: 1,
          height: 6,
          borderRadius: 3,
          backgroundColor: 'rgba(128,128,128,0.13)',
          '& .MuiLinearProgress-bar': {
            borderRadius: 3,
            backgroundColor: color,
            transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
          },
        }}
      />
    </Box>
  </StatTile>
  )
}

export default MetricTile
