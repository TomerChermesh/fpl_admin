import React from 'react'
import { Box, Typography, Skeleton } from '@mui/material'
import type { InterestScore } from 'api/league'
import { getScoreColor } from 'utils/scoreColor'
import { radius } from 'constants/theme'
import MetricRow from 'components/structure/MetricRow'
import MetricTile from 'components/structure/MetricTile'
import { TbArrowsExchange, TbCards, TbTargetArrow } from 'react-icons/tb'
import CaptainArmbandIcon from 'components/structure/CaptainArmbandIcon'
import InterestScoreBadge from 'components/structure/InterestScoreBadge'
import SectionCard from 'components/structure/SectionCard'
import StatTile from 'components/structure/StatTile'

interface Props {
  interest: InterestScore | null
  loading?: boolean
  /** 'tiles' shows each metric as a square tile (phone Score tab). Default: one row per metric. */
  layout?: 'rows' | 'tiles'
}

const InterestScoreCard: React.FC<Props> = ({ interest, loading, layout = 'rows' }) => {
  if (loading) {
    return (
      <SectionCard
        title="Interest Score"
        action={<Skeleton variant="rounded" width={96} height={30} sx={{ borderRadius: '5px' }} />}
      >
        <Skeleton variant="rounded" height={12} sx={{ mb: 1.2, borderRadius: '8px' }} />
        <Skeleton variant="rounded" height={12} sx={{ mb: 1.2, borderRadius: '8px' }} />
        <Skeleton variant="rounded" height={12} sx={{ mb: 1.5, borderRadius: '8px' }} />
        <Skeleton variant="rounded" height={44} sx={{ borderRadius: `${radius.tile}px` }} />
      </SectionCard>
    )
  }

  if (!interest) {
    return (
      <SectionCard title="Interest Score">
        <Typography
          sx={{
            fontFamily: 'PremierLeagueRegular',
            fontSize: '0.8rem',
            opacity: 0.65,
            lineHeight: 1.5,
          }}
        >
          No interest score yet. Hit Calculate again to refresh (cached results may be outdated).
        </Typography>
      </SectionCard>
    )
  }

  const scoreColor = getScoreColor(interest.total_interest_score)
  const metrics = [
    { label: 'Captain diversity', value: interest.captain_diversity, icon: CaptainArmbandIcon },
    { label: 'Differentials', value: interest.differentials_captains, icon: TbTargetArrow },
    { label: 'Chip activity', value: interest.chips_usability, icon: TbCards },
    { label: 'Transfer activity', value: interest.transfer_activity ?? 0, icon: TbArrowsExchange },
  ]

  const summaryText = (
    <Typography
      sx={{
        fontFamily: 'PremierLeagueRegular',
        fontSize: '0.85rem',
        lineHeight: 1.55,
        opacity: 0.88,
      }}
    >
      {interest.summary}
    </Typography>
  )
  const badge = (
    <InterestScoreBadge score={interest.total_interest_score} verdict={interest.verdict} animate={layout === 'tiles'} />
  )

  // Phone Interest tab: metric tiles in one card, the written summary in its own card
  if (layout === 'tiles') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <SectionCard title="Interest Score" action={badge}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
            {metrics.map(m => (
              <MetricTile key={m.label} label={m.label} value={m.value} icon={m.icon} color={getScoreColor(m.value * 10)} />
            ))}
          </Box>
        </SectionCard>
        <SectionCard title="Summary" sx={{ borderLeft: `3px solid ${scoreColor}` }}>
          {summaryText}
        </SectionCard>
      </Box>
    )
  }

  return (
    <SectionCard title="Interest Score" action={badge}>
      {metrics.map(m => (
        <MetricRow key={m.label} label={m.label} value={m.value} color={getScoreColor(m.value * 10)} />
      ))}

      <StatTile
        sx={{
          mt: 1.5,
          px: 1.5,
          py: 1,
          borderLeft: `2.5px solid ${scoreColor}`,
        }}
      >
        {summaryText}
      </StatTile>
    </SectionCard>
  )
}

export default InterestScoreCard
