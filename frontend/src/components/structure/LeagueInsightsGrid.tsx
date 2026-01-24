import * as React from 'react'
import { Box, Grid, Paper, Typography, useTheme, useMediaQuery } from '@mui/material'

interface LeagueInsights {
  current_leader: {
    entry_name: string
    total: number
  }
  most_points: string
  points: number
  most_event_transfers: string
  event_transfers: number
  most_points_on_bench: string
  points_on_bench: number
}

interface Props {
  insights: LeagueInsights | null
}

const boxes = [
  { title: 'Current Leader', emoji: '👑', keyName: 'current_leader', valueKey: 'total' },
  { title: 'Gameweek Leader', emoji: '🔥', keyName: 'most_points', valueKey: 'points' },
  { title: 'Most Transfers', emoji: '🕹️', keyName: 'most_event_transfers', valueKey: 'event_transfers' },
  { title: 'Most Bench Points', emoji: '🐑', keyName: 'most_points_on_bench', valueKey: 'points_on_bench' },
]

const LeagueInsightsGrid: React.FC<Props> = ({ insights }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  if (!insights) return null

  return (
    <Grid container spacing={{ xs: 1.5, sm: 2 }}>
      {boxes.map((box) => {
        const keyData =
          box.keyName === 'current_leader'
            ? insights.current_leader.entry_name
            : (insights as any)[box.keyName]
        const value =
          box.keyName === 'current_leader'
            ? insights.current_leader.total
            : (insights as any)[box.valueKey]

        return (
          <Grid key={box.title} item xs={6}>
            <Box sx={{ position: 'relative' }}>
              <Paper
                sx={{
                  p: { xs: 1.5, sm: 2 },
                  textAlign: 'center',
                  overflow: 'visible',
                  position: 'relative',
                  height: { xs: 120, sm: 150 },
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  borderRadius: '12px',
                  border: '1px solid rgba(0,0,0,0.06)',
                  boxShadow: theme.palette.mode === 'dark'
                    ? '0 4px 14px rgba(255,255,255,0.06)'
                    : '0 4px 12px rgba(0,0,0,0.10)',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: { xs: -12, sm: -18 },
                    left: { xs: -6, sm: -8 },
                    transform: 'rotate(-15deg)',
                    transformOrigin: 'center',
                    fontSize: { xs: 18, sm: 24 },
                    zIndex: 2,
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))'
                  }}
                >
                  {box.emoji}
                </Box>

                <Typography 
                  variant='subtitle1' 
                  fontFamily='PremierLeagueBold'
                  sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' } }}
                >
                  {box.title}
                </Typography>
                <Typography 
                  variant='body1' 
                  fontFamily='PremierLeagueRegular'
                  sx={{ 
                    fontSize: { xs: '0.7rem', sm: '0.875rem' },
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    px: 0.5
                  }}
                >
                  {keyData}
                </Typography>
                <Typography 
                  variant='h6' 
                  fontFamily='PremierLeagueBold'
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' } }}
                >
                  {value}
                </Typography>
              </Paper>
            </Box>
          </Grid>
        )
      })
    }
    </Grid>
  )
}

export default LeagueInsightsGrid
