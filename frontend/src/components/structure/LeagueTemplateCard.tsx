import * as React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import type { LeagueTemplate, TemplatinessStats } from 'api/league'
import { formatDecimal } from 'utils/numbers'
import { shirtImageSrc } from 'utils/shirtSrc'

const POS_ORDER: { elementType: number }[] = [
  { elementType: 1 },
  { elementType: 2 },
  { elementType: 3 },
  { elementType: 4 },
]

interface Props {
  template: LeagueTemplate | null
  templatiness: TemplatinessStats | null
  totalTeams: number
}

const LeagueTemplateCard: React.FC<Props> = ({ template, templatiness, totalTeams }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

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
  const jacTop10Pct = templatiness != null ? templatiness.xi_jaccard_avg_top10 * 100 : null
  const showSimilarity = jacLeaguePct != null || jacTop10Pct != null

  const statPill = (r: (typeof template.players)[0]) => {
    const cnt = typeof r.starts_league_count === 'number' ? r.starts_league_count : 0
    const pct =
      typeof r.starts_league_pct === 'number'
        ? r.starts_league_pct
        : totalTeams > 0
          ? (cnt / totalTeams) * 100
          : 0
    return (
      <Box
        sx={{
          mt: 0.5,
          px: 0.85,
          py: 0.25,
          borderRadius: 999,
          backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.065)',
          border: '1px solid',
          borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.08)',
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
            fontSize: { xs: '0.66rem', sm: '0.7rem' },
            lineHeight: 1.2,
          }}
        >
          {cnt}
        </Typography>
        <Box
          sx={{
            width: '1px',
            height: '0.65em',
            backgroundColor: isDark ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.18)',
            flexShrink: 0,
          }}
        />
        <Typography
          component="span"
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: { xs: '0.66rem', sm: '0.7rem' },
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
        flexWrap: 'wrap',
        gap: { xs: 1.5, sm: 2.25 },
        width: '100%',
        py: { xs: 0.35, sm: 0.5 },
      }}
    >
      {rows.map((r) => {
        const pid = r.player?.id ?? 0
        const tid = r.player?.team ?? 0
        return (
          <Box
            key={pid}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              minWidth: { xs: 64, sm: 76 },
              maxWidth: { xs: 100, sm: 112 },
            }}
          >
            <Box
              component="img"
              src={shirtImageSrc(tid)}
              alt=""
              sx={{
                width: { xs: 28, sm: 34 },
                height: { xs: 35, sm: 42 },
                objectFit: 'contain',
                display: 'block',
                mb: 0.75,
                filter: isDark
                  ? 'drop-shadow(0 2px 6px rgba(0,0,0,0.45))'
                  : 'drop-shadow(0 2px 5px rgba(0,0,0,0.12))',
              }}
            />
            <Typography
              sx={{
                fontFamily: 'PremierLeagueBold',
                fontSize: { xs: '0.74rem', sm: '0.82rem' },
                lineHeight: 1.25,
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                width: '100%',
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

  const similarityBadge = (label: string, pct: number | null) => {
    if (pct == null) return null
    return (
      <Box
        sx={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0.2,
          px: { xs: 1, sm: 1.25 },
          py: { xs: 0.5, sm: 0.6 },
          borderRadius: 2,
          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)',
          border: '1px solid',
          borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
          minWidth: { xs: 88, sm: 100 },
        }}
      >
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: '0.5rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            opacity: 0.45,
            lineHeight: 1.2,
            textAlign: 'center',
          }}
        >
          {label}
        </Typography>
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: { xs: '0.88rem', sm: '0.96rem' },
            lineHeight: 1,
          }}
        >
          {formatDecimal(pct)}%
        </Typography>
      </Box>
    )
  }

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header row: title left, badges right, same line, no extra height */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          width: '100%',
          mb: { xs: 1.5, sm: 2 },
          gap: 1,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: { xs: '1rem', sm: '1.25rem' },
            lineHeight: 1.2,
            flexShrink: 0,
          }}
        >
          League template XI
        </Typography>

        {showSimilarity && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: { xs: 0.55, sm: 0.65 },
              flexShrink: 0,
            }}
          >
            {similarityBadge('League Similarity', jacLeaguePct)}
            {similarityBadge('Top 10 Similarity', jacTop10Pct)}
          </Box>
        )}
      </Box>

      {/* Pitch */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          maxWidth: 560,
          mx: 'auto',
          gap: { xs: 2, sm: 2.5 },
          py: { xs: 0.5, sm: 1 },
          px: { xs: 0.5, sm: 1 },
        }}
      >
        {POS_ORDER.map(({ elementType }) => {
          const rows = byType[elementType]
          if (!rows.length) return null
          return <React.Fragment key={elementType}>{rowOfCells(rows)}</React.Fragment>
        })}
      </Box>
    </Box>
  )
}

export default LeagueTemplateCard
