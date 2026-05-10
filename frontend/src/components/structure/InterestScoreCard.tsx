import React from 'react'
import { Box, Typography, Skeleton, useTheme } from '@mui/material'
import type { InterestScore } from 'api/league'
import { VERDICT_CONFIG } from 'constants/interest'
import { getScoreColor } from 'utils/scoreColor'
import ScoreGauge from 'components/structure/ScoreGauge'
import MetricRow from 'components/structure/MetricRow'
import RIcon from 'components/structure/RIcon'

interface Props {
  interest: InterestScore | null
  loading?: boolean
}

const InterestScoreCard: React.FC<Props> = ({ interest, loading }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  if (loading) {
    return (
      <Box>
        <Skeleton variant="rounded" sx={{ width: '100%', aspectRatio: '300 / 106', mb: 1, borderRadius: 1 }} />
        <Skeleton variant="rounded" height={12} sx={{ mb: 1.2, borderRadius: 2 }} />
        <Skeleton variant="rounded" height={12} sx={{ mb: 1.2, borderRadius: 2 }} />
        <Skeleton variant="rounded" height={12} sx={{ mb: 1.5, borderRadius: 2 }} />
        <Skeleton variant="rounded" height={44} sx={{ borderRadius: 1.5 }} />
      </Box>
    )
  }

  if (!interest) return null

  const cfg = VERDICT_CONFIG[interest.verdict] ?? VERDICT_CONFIG.ok
  const scoreColor = getScoreColor(interest.total_interest_score)

  return (
    <Box>
      {/* ── Gauge (full width) + verdict/score overlay ── */}
      <Box sx={{ position: 'relative', width: '100%', mb: 1 }}>
        <ScoreGauge score={interest.total_interest_score} color={scoreColor} />

        {/* Overlay: verdict label + score centered at arc bottom */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            textAlign: 'center',
            pointerEvents: 'none',
            pb: 0.25,
          }}
        >
          {/* Verdict badge */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.55,
              px: 1.1,
              py: 0.3,
              mb: 0.5,
              borderRadius: 1,
              backgroundColor: cfg.trackColor,
              border: `1px solid ${cfg.color}35`,
            }}
          >
            <RIcon icon={cfg.Icon} size={13} color={cfg.color} />
            <Typography
              sx={{
                fontFamily: 'PremierLeagueBold',
                fontSize: '0.72rem',
                color: cfg.color,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}
            >
              {cfg.label}
            </Typography>
          </Box>

          {/* Score */}
          <Box>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueBold',
                fontSize: '2rem',
                lineHeight: 1,
                color: scoreColor,
                textShadow: `0 0 18px ${scoreColor}44`,
              }}
            >
              {interest.total_interest_score}
            </Typography>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: '0.6rem',
                opacity: 0.38,
                letterSpacing: '0.09em',
                mt: 0.1,
              }}
            >
              /100
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* ── Metric bars ── */}
      <MetricRow
        label="Captain Diversity"
        value={interest.captain_diversity}
        color={getScoreColor(interest.captain_diversity * 10)}
      />
      <MetricRow
        label="Differentials"
        value={interest.differentials_captains}
        color={getScoreColor(interest.differentials_captains * 10)}
      />
      <MetricRow
        label="Chip Activity"
        value={interest.chips_usability}
        color={getScoreColor(interest.chips_usability * 10)}
      />
      {(() => {
        const raw = interest.templatiness
        const t = typeof raw === 'number' ? raw : Number(raw)
        if (Number.isNaN(t)) return null
        return (
          <MetricRow
            label="Templatiness"
            value={t}
            color={getScoreColor((10 - t) * 10)}
          />
        )
      })()}

      {/* ── Summary ── */}
      <Box
        sx={{
          mt: 1.25,
          px: 1.25,
          py: 1,
          borderRadius: 1,
          backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.035)',
          borderLeft: `2.5px solid ${scoreColor}`,
        }}
      >
        <Typography
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: '0.78rem',
            lineHeight: 1.55,
            fontStyle: 'italic',
            opacity: 0.78,
          }}
        >
          {interest.summary}
        </Typography>
      </Box>
    </Box>
  )
}

export default InterestScoreCard
