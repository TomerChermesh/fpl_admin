import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import type { GwSummaryTeam } from 'api/league'
import { GafferIcon, SheepIcon } from 'components/structure/BenchIcons'

interface Props {
  gaffer: GwSummaryTeam | null | undefined
  sheep: GwSummaryTeam | null | undefined
}

type Role = 'gaffer' | 'sheep'

const ROLE = {
  gaffer: { color: '#2e7d32', label: 'The Gaffer' },
  sheep: { color: '#B43631', label: 'The Sheep' },
} as const

const Row: React.FC<{ role: Role; team: GwSummaryTeam; isDark: boolean }> = ({ role, team, isDark }) => {
  const { color: accent, label } = ROLE[role]
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        px: 1.5,
        py: 1.25,
        borderRadius: 2,
        borderLeft: `4px solid ${accent}`,
        backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,34,41,0.03)',
      }}
    >
      <Box sx={{ flexShrink: 0, display: 'flex' }}>
        {role === 'gaffer' ? <GafferIcon size={44} /> : <SheepIcon size={44} />}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: '0.62rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: accent,
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: '0.95rem',
            lineHeight: 1.2,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {team.entry_name || '—'}
        </Typography>
        <Typography
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: '0.72rem',
            opacity: 0.65,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {team.manager_name}
        </Typography>
      </Box>
      <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
        <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '1.5rem', lineHeight: 1 }}>{team.points}</Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.62rem', opacity: 0.65 }}>on bench</Typography>
      </Box>
    </Box>
  )
}

const BenchWarmers: React.FC<Props> = ({ gaffer, sheep }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  return (
    <Box>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1rem', sm: '1.15rem' }, mb: 1.5 }}>
        Bench Watch
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        {gaffer ? <Row role="gaffer" team={gaffer} isDark={isDark} /> : null}
        {sheep ? (
          <Row role="sheep" team={sheep} isDark={isDark} />
        ) : (
          <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', opacity: 0.75 }}>
            No sheep this GW, nobody left points on the bench
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default BenchWarmers
