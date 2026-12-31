import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import type { GwSummary } from 'api/league'
import SectionCard from 'components/structure/SectionCard'
import CountUp from 'components/structure/CountUp'
import { Podium } from 'components/structure/GwPodium'
import { colors } from 'constants/colors'
import { smallLabelSx } from 'constants/theme'
import { formatDecimal } from 'utils/numbers'
import { labelShift, scoreHue, scoreStrip } from 'utils/scoreStrip'

interface Props {
  gameweek: string
  summary: GwSummary
  /** Phone Scores tab: the league's scores and the top three as separate cards */
  split?: boolean
}

const DOT = 9
const STEP = DOT + 2

const markerLabelSx = { ...smallLabelSx, whiteSpace: 'nowrap', lineHeight: 1 } as const
const labelSx = { ...smallLabelSx, fontSize: '0.72rem', color: 'text.secondary' } as const

const pop = keyframes`from { opacity: 0; transform: translateX(-50%) scale(0); } to { opacity: 1; transform: translateX(-50%) scale(1); }`
const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`
const draw = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`
const motion = (name: unknown, delay: number, duration = 0.45) => ({
  '@media (prefers-reduced-motion: no-preference)': {
    animation: `${name} ${duration}s cubic-bezier(.2,.8,.2,1) ${delay}ms both`,
  },
})

/** A team at one end of the range: points, team and manager */
const EndLabel: React.FC<{
  label: string
  points: number
  team?: string
  color: string
  align: 'left' | 'right'
}> = ({ label, points, team, color, align }) => (
  <Box sx={{ minWidth: 0, textAlign: align, flex: '1 1 0' }}>
    <Typography sx={labelSx}>{label}</Typography>
    <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '1.35rem', lineHeight: 1.1, color }}>
      <CountUp value={points} />
    </Typography>
    {team ? (
      <Typography
        sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.7rem', opacity: 0.7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
      >
        {team}
      </Typography>
    ) : null}
  </Box>
)

const GwScoresCard: React.FC<Props> = ({ gameweek, summary, split = false }) => {
  const isDark = useTheme().palette.mode === 'dark'
  const green = isDark ? '#5cc27a' : '#2e7d32'
  const red = isDark ? '#ef6b66' : colors.CARMINE_RED
  const scores = summary.scores ?? []
  const { dots, maxStack, pos } = scoreStrip(scores, summary.worst, summary.best)
  const avgT = pos(summary.avg)
  const medianT = pos(summary.median)
  const leader = summary.leaders[0]

  // Hero: the league average runs up, flanked by the lowest and highest scores
  const hero = (
    <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 1.5 }}>
      <EndLabel label="Lowest" points={summary.worst} team={summary.worst_team?.entry_name} color={red} align="left" />
      <Box sx={{ textAlign: 'center', flexShrink: 0 }}>
        <Typography sx={labelSx}>League average</Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '2.6rem', lineHeight: 1 }}>
          <CountUp value={summary.avg} decimal durationMs={1100} />
        </Typography>
        <Typography sx={{ ...labelSx, mt: 0.25 }}>
          Median {formatDecimal(summary.median)} · {scores.length || '—'} teams
        </Typography>
      </Box>
      <EndLabel label="Highest" points={summary.best} team={leader?.entry_name} color={green} align="right" />
    </Box>
  )

  // Every team as a dot on the lowest→highest line; dots pop in from left to right
  const spread =
    scores.length > 1 ? (
      <Box sx={{ px: `${DOT / 2}px`, mt: 2.5 }}>
        <Box sx={{ position: 'relative', height: maxStack * STEP, mt: 2.5 }}>
          {dots.map((d, i) => (
            <Box
              key={`${d.score}-${d.level}`}
              title={`${d.score} pts`}
              sx={{
                position: 'absolute',
                left: `${d.t * 100}%`,
                bottom: d.level * STEP,
                width: DOT,
                height: DOT,
                borderRadius: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: scoreHue(d.t),
                boxShadow: isDark ? '0 0 0 1.5px rgba(0,0,0,0.35)' : '0 0 0 1.5px rgba(255,255,255,0.9)',
                ...motion(pop, 200 + Math.round(d.t * 600) + d.level * 40, 0.35),
              }}
            />
          ))}
          <Box
            sx={{
              position: 'absolute',
              left: `${avgT * 100}%`,
              top: -6,
              bottom: -8,
              borderLeft: '2px dashed',
              borderColor: 'text.primary',
              opacity: 0.55,
              ...motion(fade, 900),
            }}
          />
          <Typography
            sx={{
              ...markerLabelSx,
              position: 'absolute',
              left: `${avgT * 100}%`,
              top: -20,
              transform: `translateX(${labelShift(avgT)})`,
              ...motion(fade, 900),
            }}
          >
            Avg {formatDecimal(summary.avg)}
          </Typography>
        </Box>
        <Box
          sx={{
            position: 'relative',
            height: 6,
            mt: 1,
            borderRadius: 999,
            background: `linear-gradient(90deg, ${scoreHue(0)} 0%, ${scoreHue(0.5)} 50%, ${scoreHue(1)} 100%)`,
            opacity: 0.85,
            transformOrigin: 'left',
            ...motion(draw, 0, 0.7),
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              left: `${medianT * 100}%`,
              top: '50%',
              width: 12,
              height: 12,
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: isDark ? colors.ALMOST_BLACK : colors.WHITE,
              border: '2.5px solid',
              borderColor: 'text.primary',
            }}
          />
        </Box>
        <Box sx={{ position: 'relative', height: 22 }}>
          <Typography
            sx={{ ...markerLabelSx, position: 'absolute', left: `${medianT * 100}%`, top: 10, transform: `translateX(${labelShift(medianT)})` }}
          >
            Median
          </Typography>
        </Box>
      </Box>
    ) : null

  const podium = summary.leaders.length ? <Podium leaders={summary.leaders} /> : null

  if (split) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <SectionCard title={`GW ${gameweek} Scores`}>
          {hero}
          {spread}
        </SectionCard>
        {podium ? <SectionCard title="Top three">{podium}</SectionCard> : null}
      </Box>
    )
  }

  return (
    <SectionCard title={`GW ${gameweek} Scores`}>
      {hero}
      {spread}
      {podium ? (
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ ...markerLabelSx, fontSize: '0.8rem', color: 'text.secondary', mb: 1 }}>Top three this gameweek</Typography>
          {podium}
        </Box>
      ) : null}
    </SectionCard>
  )
}

export default GwScoresCard
