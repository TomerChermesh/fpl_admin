import React from 'react'
import { Box, Typography, LinearProgress } from '@mui/material'
import type { IconType } from 'react-icons'
import { useCountUp, useGrowFromZero } from 'utils/useCountUp'

interface Props {
  label: string
  value: number
  color: string
  icon?: IconType | React.FC<{ size?: number; 'aria-hidden'?: boolean }>
}

const MetricRow: React.FC<Props> = ({ label, value, color, icon: Icon }) => {
  // The number runs up and the bar fills when the report appears
  const shown = Math.round(useCountUp(value * 10))
  const bar = useGrowFromZero(value * 10)
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.85 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, minWidth: 136 }}>
        {Icon && (
          <Box component="span" sx={{ display: 'flex', color, opacity: 0.9 }}>
            <Icon size={14} aria-hidden />
          </Box>
        )}
        <Typography
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: '0.76rem',
            opacity: 0.65,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={bar}
        sx={{
          flex: 1,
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
      <Typography
        sx={{
          fontFamily: 'PremierLeagueBold',
          fontSize: '0.78rem',
          color,
          minWidth: 28,
          textAlign: 'right',
        }}
      >
        {shown}
      </Typography>
    </Box>
  )
}

export default MetricRow
