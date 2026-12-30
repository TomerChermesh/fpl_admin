import * as React from 'react'
import { Box, Paper, Typography, useTheme } from '@mui/material'

interface LeagueInsights {
  current_leader: {
    entry_name: string
    player_name?: string
    total: number
  }
  most_points: string
  most_points_manager?: string
  points: number
  most_event_transfers: string
  most_event_transfers_manager?: string
  event_transfers: number
  most_points_on_bench: string
  most_points_on_bench_manager?: string
  points_on_bench: number
}

interface Props {
  insights: LeagueInsights | null
}

const LeagueInsightsGrid: React.FC<Props> = ({ insights }) => {
  const theme = useTheme()

  if (!insights) return null

  const items = [
    {
      title: 'Current Leader',
      emoji: '👑',
      team: insights.current_leader.entry_name,
      manager: insights.current_leader.player_name ?? '',
      value: insights.current_leader.total,
    },
    {
      title: 'GW Leader',
      emoji: '🔥',
      team: insights.most_points,
      manager: insights.most_points_manager ?? '',
      value: insights.points,
    },
    {
      title: 'Most ֿGW Transfers',
      emoji: '🕹️',
      team: insights.most_event_transfers,
      manager: insights.most_event_transfers_manager ?? '',
      value: insights.event_transfers,
    },
    {
      title: 'Most GW Bench Pts',
      emoji: '🐑',
      team: insights.most_points_on_bench,
      manager: insights.most_points_on_bench_manager ?? '',
      value: insights.points_on_bench,
    },
  ]

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {items.map((item) => (
        <Paper
          key={item.title}
          sx={{
            px: { xs: 1, sm: 2 },
            py: { xs: 1, sm: 1.25 },
            display: 'flex',
            alignItems: 'center',
            borderRadius: '10px',
            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.06)'}`,
            boxShadow: theme.palette.mode === 'dark'
              ? '0 2px 8px rgba(255,255,255,0.04)'
              : '0 2px 6px rgba(0,0,0,0.07)',
          }}
        >
            <Typography
            sx={{
              fontSize: { xs: '1.1rem', sm: '1.3rem' },
              mr: 1.5,
              flexShrink: 0,
              lineHeight: 1,
            }}
          >
            {item.emoji}
          </Typography>

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueBold',
                fontSize: { xs: '0.75rem', sm: '0.85rem' },
                color: 'text.secondary',
                lineHeight: 1.2,
                mb: 0.25
              }}>
              {item.title}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, minWidth: 0 }}>
              <Typography
                noWrap
                sx={{
                  fontFamily: 'PremierLeagueBold',
                  fontSize: { xs: '0.85rem', sm: '0.95rem' },
                  lineHeight: 1.3
                }}>
                {item.team}
              </Typography>
              {item.manager && (
                <Typography
                  noWrap
                  sx={{
                    fontFamily: 'PremierLeagueRegular',
                    fontSize: { xs: '0.7rem', sm: '0.78rem' },
                    color: 'text.disabled',
                    lineHeight: 1.3,
                    flexShrink: 1,
                    minWidth: 0
                  }}>
                  {item.manager}
                </Typography>
              )}
            </Box>
          </Box>

          <Typography
            sx={{
              fontFamily: 'PremierLeagueBold',
              fontSize: { xs: '0.9rem', sm: '1.1rem' },
              ml: 1.5,
              flexShrink: 0,
              color: theme.palette.mode === 'dark' ? 'primary.light' : 'black'
            }}>
            {item.value}
          </Typography>
        </Paper>
      ))}
    </Box>
  )
}

export default LeagueInsightsGrid
