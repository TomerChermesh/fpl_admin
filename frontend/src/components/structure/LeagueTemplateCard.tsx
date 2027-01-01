import * as React from 'react'
import { Box, Tooltip, Typography, useTheme } from '@mui/material'
import { colors } from 'constants/colors'
import type { LeagueTemplate, TemplatinessStats } from 'api/league'
import { formatDecimal } from 'utils/numbers'
import { shirtImageSrc } from 'utils/shirtSrc'
import TemplatePitchSurface from 'components/structure/TemplatePitchSurface'
import SectionCard from 'components/structure/SectionCard'
import { radius } from 'constants/theme'
import { TEMPLATE_PITCH_POS_ORDER } from 'components/structure/templatePitchLayout'
import CountUp from 'components/structure/CountUp'
import { useCountUp } from 'utils/useCountUp'

interface Props {
  template: LeagueTemplate | null
  templatiness: TemplatinessStats | null
  totalTeams: number
  /** Narrow side column — smaller pitch, badges above grass */
  compact?: boolean
  /** Phone Template tab: the pitch stretches down to fill the screen */
  tall?: boolean
  /** Show each player's GW points, plus a template total next to similarity */
  showGwPoints?: boolean
  templateGwPoints?: number | null
  leagueAvgPoints?: number | null
}

const FPL_CAPTAIN_PURPLE = '#37003C'

const pointsArrow = (templatePoints: number, average: number) => {
  if (templatePoints === average) return null
  const up = templatePoints > average
  return (
    <Box component="span" sx={{ color: up ? '#2e7d32' : '#B43631', ml: 0.4 }}>
      {up ? '▲' : '▼'}
    </Box>
  )
}

const LeagueTemplateCard: React.FC<Props> = ({
  template,
  templatiness,
  totalTeams,
  compact = false,
  tall = false,
  showGwPoints = false,
  templateGwPoints = null,
  leagueAvgPoints = null,
}) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  // The similarity number runs up when the pitch appears
  const similarityTarget = templatiness != null ? templatiness.xi_jaccard_avg_league * 100 : 0
  const similarityShown = useCountUp(similarityTarget)

  if (!template?.players?.length) {
    return null
  }

  const byType: Record<number, typeof template.players> = { 1: [], 2: [], 3: [], 4: [] }
  for (const row of template.players) {
    const et = Number(row.player?.element_type ?? 0)
    if (et >= 1 && et <= 4) {
      byType[et].push(row)
    }
  }

  const jacLeaguePct = templatiness != null ? templatiness.xi_jaccard_avg_league * 100 : null
  const showSimilarity = jacLeaguePct != null

  const statPill = (r: (typeof template.players)[0]) => {
    const cnt = typeof r.starts_league_count === 'number' ? r.starts_league_count : 0
    const pct =
      typeof r.starts_league_pct === 'number'
        ? r.starts_league_pct
        : totalTeams > 0
          ? (cnt / totalTeams) * 100
          : 0
    const pts = typeof r.gw_points === 'number' ? r.gw_points : r.player?.event_points ?? 0
    const divider = (
      <Box
        sx={{
          width: '1px',
          height: '0.65em',
          backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.18)',
          flexShrink: 0,
        }}
      />
    )
    const fontSize = compact ? '0.62rem' : { xs: '0.68rem', sm: '0.76rem', md: '0.82rem' }
    const stats = (
      <Box
        sx={{
          px: compact ? 0.75 : { xs: 1, sm: 1.15 },
          py: compact ? 0.25 : { xs: 0.35, sm: 0.4 },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.5,
          whiteSpace: 'nowrap',
        }}
      >
        <Typography component="span" sx={{ fontFamily: 'PremierLeagueBold', fontSize, lineHeight: 1.2 }}>
          {cnt}
        </Typography>
        {divider}
        <Typography component="span" sx={{ fontFamily: 'PremierLeagueRegular', fontSize, opacity: 0.78, lineHeight: 1.2 }}>
          {formatDecimal(pct)}%
        </Typography>
      </Box>
    )
    const pillSx = {
      mt: 0.5,
      backgroundColor: isDark ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.92)',
      border: '1px solid',
      borderColor: isDark ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.1)',
    }
    if (showGwPoints) {
      return (
        <Box sx={{ ...pillSx, borderRadius: 1.5, overflow: 'hidden', display: 'inline-flex', flexDirection: 'column' }}>
          <Box
            sx={{
              backgroundColor: colors.ALMOST_BLACK,
              color: '#fff',
              fontFamily: 'PremierLeagueBold',
              fontSize,
              lineHeight: 1.35,
              textAlign: 'center',
              whiteSpace: 'nowrap',
            }}
          >
            <CountUp value={pts} /> {pts === 1 ? 'pt' : 'pts'}
          </Box>
          {stats}
        </Box>
      )
    }
    return (
      <Box
        sx={{
          ...pillSx,
          px: compact ? 0.75 : { xs: 1, sm: 1.15 },
          py: compact ? 0.25 : { xs: 0.35, sm: 0.4 },
          borderRadius: 999,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.5,
          whiteSpace: 'nowrap',
        }}
      >
        <Typography
          component="span"
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: compact ? '0.62rem' : { xs: '0.68rem', sm: '0.76rem', md: '0.82rem' },
            lineHeight: 1.2,
          }}
        >
          {cnt}
        </Typography>
        {divider}
        <Typography
          component="span"
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: compact ? '0.62rem' : { xs: '0.68rem', sm: '0.76rem', md: '0.82rem' },
            opacity: 0.78,
            lineHeight: 1.2,
          }}
        >
          {formatDecimal(pct)}%
        </Typography>
      </Box>
    )
  }

  const rowOfCells = (rows: typeof template.players) => (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        flexWrap: 'nowrap',
        gap: compact ? 0.75 : { xs: 1, sm: 1.5, md: 2 },
        width: '100%',
        maxWidth: '100%',
        py: { xs: 0.2, sm: 0.35 },
      }}
    >
      {rows.map((r) => {
        const pid = r.player?.id ?? 0
        const tid = r.player?.team ?? 0
        const isGoalkeeper = Number(r.player?.element_type) === 1
        return (
          <Box
            key={pid}
            className='template-player'
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              minWidth: compact ? 48 : { xs: 64, sm: 76, md: 88 },
              maxWidth: compact ? 72 : { xs: 108, sm: 124, md: 140 },
              flex: rows.length <= 3 ? '0 1 auto' : '1 1 0',
            }}
          >
            <Box sx={{ position: 'relative', mb: 0.75 }}>
              <Box
                component="img"
                src={shirtImageSrc(tid, isGoalkeeper)}
                alt=""
                sx={{
                  width: compact ? 28 : { xs: 34, sm: 42, md: 48 },
                  height: compact ? 34 : { xs: 42, sm: 52, md: 60 },
                  objectFit: 'contain',
                  display: 'block',
                  filter: isDark
                    ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))'
                    : 'drop-shadow(0 2px 5px rgba(0,0,0,0.12))',
                }}
              />
              {r.is_captain ? (
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: compact ? -8 : -10,
                    width: compact ? 11 : 14,
                    height: compact ? 11 : 14,
                    borderRadius: '50%',
                    backgroundColor: FPL_CAPTAIN_PURPLE,
                    color: '#fff',
                    fontFamily: 'PremierLeagueBold',
                    fontSize: compact ? '0.42rem' : '0.52rem',
                    lineHeight: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
                  }}
                >
                  C
                </Box>
              ) : null}
            </Box>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueBold',
                fontSize: compact ? '0.68rem' : { xs: '0.78rem', sm: '0.86rem', md: '0.94rem' },
                lineHeight: 1.25,
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '100%',
                color: '#fff',
                textShadow:
                  '0 0 1px rgba(0,0,0,0.95), 0 1px 3px rgba(0,0,0,0.85), 0 2px 10px rgba(0,0,0,0.55)',
              }}
            >
              {r.player?.web_name ?? '—'}
            </Typography>
            {statPill(r)}
          </Box>
        )
      })}
    </Box>
  )

  const similarityBadge = () => (
    <Box
      sx={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0.15,
        px: compact ? 0.65 : { xs: 0.85, sm: 1.1 },
        py: compact ? 0.35 : { xs: 0.45, sm: 0.55 },
        borderRadius: 1.5,
        backgroundColor: isDark ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.94)',
        border: '1px solid',
        borderColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.12)',
        boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
        minWidth: compact ? 58 : { xs: 72, sm: 80 },
      }}
    >
      <Typography
        sx={{
          fontFamily: 'PremierLeagueBold',
          fontSize: compact ? '0.5rem' : '0.56rem',
          opacity: 0.75,
          lineHeight: 1.2,
          textAlign: 'center',
          color: isDark ? '#fff' : 'inherit',
        }}
      >
        Similarity
      </Typography>
      <Typography
        sx={{
          fontFamily: 'PremierLeagueBold',
          fontSize: compact ? '0.72rem' : { xs: '0.82rem', sm: '0.9rem' },
          lineHeight: 1,
          color: isDark ? '#fff' : 'inherit',
        }}
      >
        {formatDecimal(similarityShown)}%
      </Typography>
    </Box>
  )

  const templatePointsBadge = (points: number, average: number | null) => (
    <Tooltip title={average != null ? `Template XI points · league avg ${formatDecimal(average)}` : 'Template XI points'}>
      <Box
        sx={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.15,
          px: compact ? 0.65 : { xs: 0.85, sm: 1.1 },
          py: compact ? 0.35 : { xs: 0.45, sm: 0.55 },
          borderRadius: 1.5,
          backgroundColor: isDark ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.94)',
          border: '1px solid',
          borderColor: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.12)',
          boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
          minWidth: compact ? 58 : { xs: 72, sm: 80 },
        }}
      >
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: compact ? '0.5rem' : '0.56rem',
            opacity: 0.75,
            lineHeight: 1.2,
            textAlign: 'center',
            color: isDark ? '#fff' : 'inherit',
          }}
        >
          GW Points
        </Typography>
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: compact ? '0.72rem' : { xs: '0.82rem', sm: '0.9rem' },
            lineHeight: 1,
            color: isDark ? '#fff' : 'inherit',
          }}
        >
          <CountUp value={points} />
          {average != null ? pointsArrow(points, average) : null}
        </Typography>
      </Box>
    </Tooltip>
  )

  return (
    <SectionCard title="League Template XI">
      <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
        <TemplatePitchSurface
          borderRadius={`${radius.tile}px`}
          // app bar + report bar + card title + tab bar + gaps ≈ 330px
          minHeight={tall ? 'calc(100dvh - 330px - env(safe-area-inset-top) - env(safe-area-inset-bottom))' : undefined}
          overlay={
            showSimilarity || (showGwPoints && templateGwPoints != null) ? (
              <Box
                sx={{
                  position: 'absolute',
                  top: compact ? '8%' : { xs: '9%', sm: '10%' },
                  right: compact ? '7%' : { xs: '8%', sm: '9%' },
                  zIndex: 3,
                  pointerEvents: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: 0.75,
                }}
              >
                {showSimilarity ? similarityBadge() : null}
                {showGwPoints && templateGwPoints != null
                  ? templatePointsBadge(templateGwPoints, leagueAvgPoints)
                  : null}
              </Box>
            ) : null
          }
        >
          <Box
            sx={{
              position: 'relative',
              zIndex: 2,
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-evenly',
              alignItems: 'center',
              width: '100%',
              px: compact ? 1.5 : { xs: 2.5, sm: 3.5, md: 4 },
              py: compact ? 0.75 : { xs: 1.25, sm: 1.75, md: 2 },
              boxSizing: 'border-box',
            }}
          >
            {TEMPLATE_PITCH_POS_ORDER.map((elementType) => {
              const rows = byType[elementType]
              if (!rows.length) return null
              return <React.Fragment key={elementType}>{rowOfCells(rows)}</React.Fragment>
            })}
          </Box>
        </TemplatePitchSurface>
      </Box>
    </SectionCard>
  )
}

export default LeagueTemplateCard
