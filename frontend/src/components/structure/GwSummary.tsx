import React from 'react'
import { Box } from '@mui/material'
import type { Captain } from 'types/fpl/elements'
import type { GwSummary as GwSummaryData, LeagueTemplate, TemplatinessStats } from 'api/league'
import BenchWarmers from 'components/structure/BenchWarmers'
import SummaryCaptainsBroadcast from 'components/broadcast/SummaryCaptains'
import TemplateBroadcast from 'components/broadcast/Template'
import SectionCard from 'components/structure/SectionCard'
import GwScoresCard from 'components/structure/GwScoresCard'
import TransferVerdicts from 'components/structure/TransferVerdicts'
import { columnSx, mainGridSx } from 'constants/layout'

// Below lg the two columns dissolve into the single-column grid so `order` can interleave their cards.
const stackedColumnSx = { ...columnSx, display: { xs: 'contents', lg: 'flex' } }
const mobileOrder = (order: number) => ({ order: { xs: order, lg: 0 } })

interface Props {
  leagueName: string
  gameweek: string
  captains: Captain[]
  totalTeams: number
  summary: GwSummaryData
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
}

const GwSummaryView: React.FC<Props> = ({
  gameweek,
  captains,
  totalTeams,
  summary,
  leagueTemplate,
  templatiness,
}) => {
  return (
    <Box sx={mainGridSx}>
      <Box sx={stackedColumnSx}>
        <SectionCard
          sx={mobileOrder(1)}
          title="Captains"
        >
          <SummaryCaptainsBroadcast captains={captains} totalTeams={totalTeams} />
        </SectionCard>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
            gap: 3,
            ...mobileOrder(3),
          }}
        >
          <BenchWarmers gaffer={summary.bench_gaffer} sheep={summary.bench_sheep} />
          {summary.transfer_hero !== undefined ? (
            <TransferVerdicts hero={summary.transfer_hero ?? null} flop={summary.transfer_flop ?? null} />
          ) : null}
        </Box>
      </Box>

      <Box sx={stackedColumnSx}>
        <Box sx={mobileOrder(2)}>
          <GwScoresCard gameweek={gameweek} summary={summary} />
        </Box>

        <Box sx={mobileOrder(4)}>
          <SectionCard title="League Template XI">
            <TemplateBroadcast
              template={leagueTemplate ?? null}
              templatiness={templatiness ?? null}
              totalTeams={totalTeams}
              showGwPoints
              templateGwPoints={summary.template_gw_points}
              leagueAvgPoints={summary.avg}
            />
          </SectionCard>
        </Box>
      </Box>

    </Box>
  )
}

export default GwSummaryView
