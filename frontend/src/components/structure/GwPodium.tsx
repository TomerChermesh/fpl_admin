import { GLASS, GLASS_STRONG, SOLID } from 'components/broadcast/tokens'
import React from 'react'
import { Box, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import type { GwSummaryTeam } from 'api/league'
import CountUp from 'components/structure/CountUp'

/** Blocks in the app's teals; the medal colour lives only on the place badge */
const PLACE = {
  1: { height: 62, color: SOLID, medal: '#E3B341', delay: 500 },
  2: { height: 46, color: GLASS_STRONG, medal: '#C5CDD6', delay: 250 },
  3: { height: 34, color: GLASS, medal: '#C4844A', delay: 0 },
} as const

// Third place rises first, the winner last
const rise = keyframes`from { transform: scaleY(0); } to { transform: scaleY(1); }`
const fadeUp = keyframes`from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; }`
const pop = keyframes`0% { transform: scale(0); } 70% { transform: scale(1.18); } 100% { transform: scale(1); }`

interface Props {
  leaders: GwSummaryTeam[]
}

export const Podium: React.FC<Props> = ({ leaders }) => {
  const text = '#fff'

  const slots = [
    leaders[1] ? { place: 2 as const, team: leaders[1] } : null,
    leaders[0] ? { place: 1 as const, team: leaders[0] } : null,
    leaders[2] ? { place: 3 as const, team: leaders[2] } : null,
  ].filter((slot): slot is { place: 1 | 2 | 3; team: GwSummaryTeam } => slot !== null)

  if (!slots.length) return null

  return (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 1, minHeight: 116 }}>
      {slots.map(({ place, team }) => {
        const style = PLACE[place]
        const motion = (name: string, extra = 0) => ({
          '@media screen': {
            animation: `${name} 0.55s cubic-bezier(.2,.8,.2,1) ${style.delay + extra}ms both`,
          },
        })
        return (
          <Box key={team.entry} sx={{ color: '#fff', textShadow: '0 2px 10px rgba(0,40,46,0.35)', flex: '1 1 0', maxWidth: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
            <Box sx={{ width: '100%', textAlign: 'center', ...motion(fadeUp, 250) }}>
              <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: place === 1 ? '1.5rem' : '1.25rem', lineHeight: 1, color: text }}>
                <CountUp value={team.points} delayMs={style.delay + 250} />
              </Typography>
              <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.72rem', mt: 0.5, lineHeight: 1.2, overflowWrap: 'anywhere' }}>
                {team.entry_name || '—'}
              </Typography>
              <Typography
                sx={{
                  fontFamily: 'PremierLeagueRegular',
                  fontSize: '0.64rem',
                  opacity: 0.65,
                  mb: 0.75,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {team.manager_name}
              </Typography>
            </Box>
            <Box
              sx={{
                width: '100%',
                height: style.height,
                borderRadius: '10px 10px 4px 4px',
                bgcolor: style.color,
                transformOrigin: 'bottom',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'center',
                pt: 0.75,
                ...motion(rise),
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
                  ...motion(pop, 350),
                }}
              >
                {place}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}
