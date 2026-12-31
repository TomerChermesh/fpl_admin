import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import type { GwSummary } from 'api/league'
import SectionCard from 'components/structure/SectionCard'
import StatTile from 'components/structure/StatTile'
import { Podium } from 'components/structure/GwPodium'
import { colors } from 'constants/colors'
import { smallLabelSx } from 'constants/theme'
import { formatDecimal } from 'utils/numbers'
import { labelShift, scoreHue, scoreStrip } from 'utils/scoreStrip'

interface Props {
  gameweek: string
  summary: GwSummary
  /** Phone Scores tab: numbers, spread and top three as three separate cards */
  split?: boolean
}

/** Same green as the high end of the score strip */
const SCORE_GREEN = '#2e7d32'

const DOT = 9
const STEP = DOT + 2

const markerLabelSx = {
  ...smallLabelSx,
  whiteSpace: 'nowrap',
  lineHeight: 1,
} as const

/** One number with its label: the same flat tile as the character rows */
const StatBox: React.FC<{ label: string; value: string | number; color?: string }> = ({ label, value, color }) => (
  <StatTile sx={{ border: '1px solid', borderColor: 'divider', px: 1.5, py: 1.25, minWidth: 0 }}>
    <Typography sx={{ ...smallLabelSx, fontSize: '0.75rem', color: 'text.secondary' }}>{label}</Typography>
    <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '1.6rem', lineHeight: 1.1, mt: 0.5, color }}>{value}</Typography>
  </StatTile>
)

const GwScoresCard: React.FC<Props> = ({ gameweek, summary, split = false }) => {
  const isDark = useTheme().palette.mode === 'dark'
  const scores = summary.scores ?? []
  const { dots, maxStack, pos } = scoreStrip(scores, summary.worst, summary.best)
  const avgT = pos(summary.avg)
  const medianT = pos(summary.median)

  const numbers = (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.25 }}>
      {/* Lighter green/red in dark mode so they stay readable on the dark card */}
      <StatBox label="Highest" value={summary.best} color={isDark ? '#5cc27a' : SCORE_GREEN} />
      <StatBox label="Lowest" value={summary.worst} color={isDark ? '#ef6b66' : colors.CARMINE_RED} />
      <StatBox label="Average" value={formatDecimal(summary.avg)} />
      <StatBox label="Median" value={formatDecimal(summary.median)} />
    </Box>
  )

  const spread = (
    scores.length > 1 ? (
        <Box sx={{ px: `${DOT / 2}px` }}>
          <Box sx={{ position: 'relative', height: maxStack * STEP, mt: 3 }}>
            {dots.map((d) => (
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
              }}
            />
            <Typography
              sx={{ ...markerLabelSx, position: 'absolute', left: `${avgT * 100}%`, top: -20, transform: `translateX(${labelShift(avgT)})` }}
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
          <Box sx={{ position: 'relative', height: 26 }}>
            <Typography
              sx={{ ...markerLabelSx, position: 'absolute', left: `${medianT * 100}%`, top: 10, transform: `translateX(${labelShift(medianT)})` }}
            >
              Median {formatDecimal(summary.median)}
            </Typography>
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Typography sx={markerLabelSx}>Median {formatDecimal(summary.median)}</Typography>
          <Typography sx={markerLabelSx}>Avg {formatDecimal(summary.avg)}</Typography>
        </Box>
      )
  )

  const podium = summary.leaders.length ? <Podium leaders={summary.leaders} /> : null

  if (split) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <SectionCard title={`GW ${gameweek} Scores`}>{numbers}</SectionCard>
        {scores.length > 1 ? <SectionCard title="Spread">{spread}</SectionCard> : null}
        {podium ? <SectionCard title="Top three">{podium}</SectionCard> : null}
      </Box>
    )
  }

  return (
    <SectionCard title={`GW ${gameweek} Scores`}>
      {numbers}
      <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography sx={{ ...markerLabelSx, fontSize: '0.8rem', color: 'text.secondary', mb: 1 }}>Spread</Typography>
        {spread}
      </Box>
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
