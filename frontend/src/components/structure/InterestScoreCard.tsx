import React from 'react'
import { Typography, Skeleton } from '@mui/material'
import type { InterestScore } from 'api/league'
import { getScoreColor } from 'utils/scoreColor'
import { radius } from 'constants/theme'
import MetricRow from 'components/structure/MetricRow'
import InterestScoreBadge from 'components/structure/InterestScoreBadge'
import SectionCard from 'components/structure/SectionCard'
import StatTile from 'components/structure/StatTile'

interface Props {
  interest: InterestScore | null
  loading?: boolean
}

const InterestScoreCard: React.FC<Props> = ({ interest, loading }) => {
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

  return (
    <SectionCard
      title="Interest Score"
      action={<InterestScoreBadge score={interest.total_interest_score} verdict={interest.verdict} />}
    >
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
      <MetricRow
        label="Transfer Activity"
        value={interest.transfer_activity ?? 0}
        color={getScoreColor((interest.transfer_activity ?? 0) * 10)}
      />

      <StatTile
        sx={{
          mt: 1.5,
          px: 1.5,
          py: 1,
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
      </StatTile>
    </SectionCard>
  )
}

export default InterestScoreCard
