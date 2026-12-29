import React from 'react'
import { Box, Typography, LinearProgress } from '@mui/material'
import StatTile from 'components/structure/StatTile'

interface Props {
  label: string
  value: number
  color: string
}

/** Square version of MetricRow for the phone's Score tab: same numbers, more room. */
const MetricTile: React.FC<Props> = ({ label, value, color }) => (
  <StatTile
    sx={{
      aspectRatio: '1 / 1',
      p: 1.75,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      minWidth: 0,
    }}
  >
    <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', opacity: 0.65, lineHeight: 1.3 }}>
      {label}
    </Typography>
    <Box>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '2.4rem', lineHeight: 1, color }}>
        {Math.round(value * 10)}
      </Typography>
      <LinearProgress
        variant="determinate"
        value={value * 10}
        sx={{
          mt: 1.25,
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
