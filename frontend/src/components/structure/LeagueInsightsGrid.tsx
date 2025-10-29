import * as React from 'react'
import { Box, Grid, Paper, Typography } from '@mui/material'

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
  if (!insights) return null

  return (
    <Grid container spacing={2}>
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
                  p: 2,
                  textAlign: 'center',
                  overflow: 'visible',
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    position: 'absolute',
                    top: -18,
                    left: -8,
                    transform: 'rotate(-15deg)',
                    transformOrigin: 'center',
                    fontSize: 24,
                    zIndex: 2,
                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
                  }}
                >
                  {box.emoji}
                </Box>

                <Typography variant='subtitle1' fontFamily='PremierLeagueBold'>
                  {box.title}
                </Typography>
                <Typography variant='body1' fontFamily='PremierLeagueRegular'>
                  {keyData}
                </Typography>
                <Typography variant='h6' fontFamily='PremierLeagueBold'>
                  {value}
                </Typography>
              </Paper>
            </Box>
          </Grid>
        )
      })}
    </Grid>
  )
}

export default LeagueInsightsGrid
