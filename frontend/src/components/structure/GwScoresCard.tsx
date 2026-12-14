import React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import type { GwSummary } from 'api/league'
import SectionCard from 'components/structure/SectionCard'
import { AccentTile } from 'components/structure/StatTile'
import { Podium } from 'components/structure/GwPodium'
import { colors } from 'constants/colors'
import { formatDecimal } from 'utils/numbers'
import { labelShift, scoreHue, scoreStrip } from 'utils/scoreStrip'

interface Props {
  gameweek: string
  summary: GwSummary
}

const DOT = 9
const STEP = DOT + 2

const markerLabelSx = {
  fontFamily: 'PremierLeagueBold',
  fontSize: '0.6rem',
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
  lineHeight: 1,
} as const

const ExtremeTile: React.FC<{ label: string; value: number; accent: string; align: 'left' | 'right' }> = ({
  label,
  value,
  accent,
  align,
}) => (
  <AccentTile
    accent={accent}
    sx={{
      px: 1.5,
      py: 0.75,
      display: 'flex',
      flexDirection: align === 'left' ? 'row-reverse' : 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 1,
    }}
  >
    <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.6rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: accent }}>
      {label}
    </Typography>
    <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1.2rem', sm: '1.35rem' }, lineHeight: 1 }}>{value}</Typography>
  </AccentTile>
)

const GwScoresCard: React.FC<Props> = ({ gameweek, summary }) => {
  const isDark = useTheme().palette.mode === 'dark'
  const scores = summary.scores ?? []
  const { dots, maxStack, pos } = scoreStrip(scores, summary.worst, summary.best)
  const avgT = pos(summary.avg)
  const medianT = pos(summary.median)

  return (
    <SectionCard title={`GW ${gameweek} Scores`}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
        <ExtremeTile label="Lowest" value={summary.worst} accent={colors.CARMINE_RED} align="left" />
        <ExtremeTile label="Highest" value={summary.best} accent="#2e7d32" align="right" />
      </Box>

      {scores.length > 1 ? (
        <Box sx={{ mt: 2, px: `${DOT / 2}px` }}>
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
        <Box sx={{ display: 'flex', gap: 2, mt: 1.5 }}>
          <Typography sx={markerLabelSx}>Median {formatDecimal(summary.median)}</Typography>
          <Typography sx={markerLabelSx}>Avg {formatDecimal(summary.avg)}</Typography>
        </Box>
      )}

      {summary.leaders.length ? (
        <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ ...markerLabelSx, fontSize: '0.62rem', letterSpacing: '0.08em', color: 'text.secondary', mb: 1 }}>
            GW Leaders
          </Typography>
          <Podium leaders={summary.leaders} />
        </Box>
      ) : null}
    </SectionCard>
  )
}

export default GwScoresCard
