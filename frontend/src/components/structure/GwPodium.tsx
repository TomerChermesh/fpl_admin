import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import type { GwSummaryTeam } from 'api/league'
/** Blocks in the app's teals; the medal colour lives only on the place badge */
const PLACE = {
  1: { height: 72, color: '#31afb4', medal: '#E3B341', label: '1' },
  2: { height: 54, color: '#7fd0d3', medal: '#C5CDD6', label: '2' },
  3: { height: 40, color: '#b4e3e5', medal: '#C4844A', label: '3' },
} as const

interface Props {
  leaders: GwSummaryTeam[]
}

export const Podium: React.FC<Props> = ({ leaders }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const text = isDark ? '#fff' : '#002229'

  const slots = [
    leaders[1] ? { place: 2 as const, team: leaders[1] } : null,
    leaders[0] ? { place: 1 as const, team: leaders[0] } : null,
    leaders[2] ? { place: 3 as const, team: leaders[2] } : null,
  ].filter((slot): slot is { place: 1 | 2 | 3; team: GwSummaryTeam } => slot !== null)

  if (!slots.length) return null

  return (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 1,
          minHeight: 140,
        }}
      >
        {slots.map(({ place, team }) => {
          const style = PLACE[place]
          return (
            <Box
              key={team.entry}
              sx={{
                flex: '1 1 0',
                maxWidth: 120,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minWidth: 0,
              }}
            >
              <Typography
                sx={{
                  fontFamily: 'PremierLeagueBold',
                  fontSize: { xs: '1.2rem', sm: '1.4rem' },
                  lineHeight: 1,
                  color: text,
                }}
              >
                {team.points}
              </Typography>
              <Typography
                sx={{
                  fontFamily: 'PremierLeagueBold',
                  fontSize: { xs: '0.7rem', sm: '0.76rem' },
                  mt: 0.5,
                  textAlign: 'center',
                  lineHeight: 1.2,
                  width: '100%',
                  overflowWrap: 'anywhere',
                }}
              >
                {team.entry_name || '—'}
              </Typography>
              <Typography
                sx={{
                  fontFamily: 'PremierLeagueRegular',
                  fontSize: { xs: '0.62rem', sm: '0.7rem' },
                  opacity: 0.65,
                  mb: 1,
                  textAlign: 'center',
                  width: '100%',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {team.manager_name}
              </Typography>
              <Box
                sx={{
                  width: '100%',
                  height: style.height,
                  borderRadius: '10px 10px 4px 4px',
                  bgcolor: style.color,
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  pt: 0.75,
                }}
              >
                <Box
                  sx={{
                    width: place === 1 ? 28 : 24,
                    height: place === 1 ? 28 : 24,
                    borderRadius: '50%',
                    bgcolor: style.medal,
                    border: '2px solid #fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'PremierLeagueBold',
                    fontSize: place === 1 ? '0.95rem' : '0.8rem',
                    lineHeight: 1,
                    color: '#1a1408',
                  }}
                >
                  {style.label}
                </Box>
              </Box>
            </Box>
          )
        })}
      </Box>
    </>
  )
}
