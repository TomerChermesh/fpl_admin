import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import type { GwSummary } from 'api/league'
import SectionCard from 'components/structure/SectionCard'
import CountUp from 'components/structure/CountUp'
import Strip from 'components/broadcast/Strip'
import { DOWN, GLASS, UP, captionSx, textShadow } from 'components/broadcast/tokens'
import StatTile from 'components/structure/StatTile'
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

const markerLabelSx = { ...smallLabelSx, whiteSpace: 'nowrap', lineHeight: 1, color: '#fff' } as const
const labelSx = { ...smallLabelSx, fontSize: '0.8rem', color: 'text.secondary' } as const

const pop = keyframes`from { opacity: 0; transform: translateX(-50%) scale(0); } to { opacity: 1; transform: translateX(-50%) scale(1); }`
const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`
const draw = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`
const motion = (name: unknown, delay: number, duration = 0.45) => ({
  '@media (prefers-reduced-motion: no-preference)': {
    animation: `${name} ${duration}s cubic-bezier(.2,.8,.2,1) ${delay}ms both`,
  },
})

const GwScoresCard: React.FC<Props> = ({ gameweek, summary, split = false }) => {
  const isDark = useTheme().palette.mode === 'dark'
  const scores = summary.scores ?? []
  const { dots, maxStack, pos } = scoreStrip(scores, summary.worst, summary.best)
  const avgT = pos(summary.avg)
  const medianT = pos(summary.median)
  const leader = summary.leaders[0]

  // Hero: the league average runs up; lowest and highest as two strips with their teams
  const hero = (
    <>
      <Box sx={{ textAlign: 'center', color: '#fff', textShadow }}>
        <Typography sx={captionSx}>League average</Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '3.6rem', lineHeight: 1, my: 0.25 }}>
          <CountUp value={summary.avg} decimal durationMs={1100} />
        </Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', opacity: 0.9 }}>
          Median {formatDecimal(summary.median)} · {scores.length || '—'} teams
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, mt: 2 }}>
        <Strip label="Lowest" labelColor={DOWN} title={summary.worst_team?.entry_name ?? '—'} value={<CountUp value={summary.worst} />} valueColor={DOWN} index={0} />
        <Strip label="Highest" labelColor={UP} title={leader?.entry_name ?? '—'} value={<CountUp value={summary.best} />} valueColor={UP} index={1} />
      </Box>
    </>
  )

  // Every team as a dot on the lowest→highest line; dots pop in from left to right
  const spread =
    scores.length > 1 ? (
      <Box sx={{ mt: 1.5, px: `${DOT / 2 + 12}px`, pt: 1.25, pb: 0.5, borderRadius: '14px', background: GLASS, color: '#fff' }}>
        <Typography sx={captionSx}>Every team's score</Typography>
        <Box sx={{ position: 'relative', height: maxStack * STEP, mt: 3.5 }}>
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
                boxShadow: '0 0 0 1.5px rgba(0,40,46,0.6)',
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
              borderColor: '#fff',
              opacity: 0.7,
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
              backgroundColor: '#00333A',
              border: '2.5px solid',
              borderColor: '#fff',
            }}
          />
        </Box>
        <Box sx={{ position: 'relative', height: 18 }}>
          <Typography
            sx={{ ...markerLabelSx, position: 'absolute', left: `${medianT * 100}%`, top: 8, transform: `translateX(${labelShift(medianT)})` }}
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
          <Typography sx={{ ...captionSx, mb: 1 }}>Top three this gameweek</Typography>
          {podium}
        </Box>
      ) : null}
    </SectionCard>
  )
}

export default GwScoresCard
