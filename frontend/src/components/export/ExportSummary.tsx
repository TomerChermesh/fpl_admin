import React from 'react'
import { Box } from '@mui/material'
import type { Captain } from 'types/fpl/elements'
import type { GwSummary, LeagueTemplate, TemplatinessStats } from 'api/league'
import SummaryCaptainsBroadcast from 'components/broadcast/SummaryCaptains'
import TemplateBroadcast from 'components/broadcast/Template'
import SectionCard from 'components/structure/SectionCard'
import GwScoresCard from 'components/structure/GwScoresCard'
import BenchWarmers from 'components/structure/BenchWarmers'
import TransferVerdicts from 'components/structure/TransferVerdicts'
import ExportShell from 'components/export/ExportShell'

interface Props {
  leagueName: string
  gameweek: string
  captains: Captain[]
  totalTeams: number
  summary: GwSummary
  isDarkMode?: boolean
  shirtImages?: Record<number, string>
  gkShirtImages?: Record<number, string>
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
}

const column: React.CSSProperties = { flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 28 }
const awardsListSx = { display: 'flex', flexDirection: 'column', gap: 0.75, '& > div': { display: 'flex', flexDirection: 'column', gap: 0.75 } } as const

const ExportSummary: React.FC<Props> = ({
  leagueName,
  gameweek,
  captains,
  totalTeams,
  summary,
  isDarkMode = false,
  leagueTemplate,
  templatiness,
}) => (
  <ExportShell id="export-summary" leagueName={leagueName} subtitle={`Gameweek ${gameweek} · Summary`} isDarkMode={isDarkMode}>
    <div style={{ display: 'flex', gap: 36, alignItems: 'flex-start' }}>
      <div style={column}>
        <SectionCard title="Captains">
          <SummaryCaptainsBroadcast captains={captains} totalTeams={totalTeams} />
        </SectionCard>
        <SectionCard title="Bench Watch">
          <Box sx={awardsListSx}>
            <BenchWarmers gaffer={summary.bench_gaffer} sheep={summary.bench_sheep} bare />
          </Box>
        </SectionCard>
        {summary.transfer_hero !== undefined ? (
          <SectionCard title="Transfer Verdict">
            <Box sx={awardsListSx}>
              <TransferVerdicts hero={summary.transfer_hero ?? null} flop={summary.transfer_flop ?? null} bare />
            </Box>
          </SectionCard>
        ) : null}
      </div>
      <div style={column}>
        <GwScoresCard gameweek={gameweek} summary={summary} />
        {leagueTemplate?.players?.length ? (
          <SectionCard title="League Template XI">
            <TemplateBroadcast
              template={leagueTemplate}
              templatiness={templatiness ?? null}
              totalTeams={totalTeams}
              showGwPoints
              templateGwPoints={summary.template_gw_points}
              leagueAvgPoints={summary.avg}
            />
          </SectionCard>
        ) : null}
      </div>
    </div>
  </ExportShell>
)

export default ExportSummary
