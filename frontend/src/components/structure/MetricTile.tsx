import React from 'react'
import { Box, Typography, LinearProgress } from '@mui/material'
import StatTile from 'components/structure/StatTile'

interface Props {
  label: string
  value: number
  color: string
}

/** Tile version of MetricRow for the phone's Score tab: same numbers, more room. */
const MetricTile: React.FC<Props> = ({ label, value, color }) => (
  <StatTile
    sx={{
      px: 1.5,
      py: 1.25,
      minWidth: 0,
    }}
  >
    <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.8rem', opacity: 0.65, lineHeight: 1.3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
      {label}
    </Typography>
    <Box sx={{ mt: 0.75 }}>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '1.6rem', lineHeight: 1, color }}>
        {Math.round(value * 10)}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={value * 10}
        sx={{
          mt: 1,
          height: 6,
          borderRadius: 3,
          backgroundColor: 'rgba(128,128,128,0.13)',
          '& .MuiLinearProgress-bar': { borderRadius: 3, backgroundColor: color },
        }}
      />
    </Box>
  </StatTile>
)

export default MetricTile
