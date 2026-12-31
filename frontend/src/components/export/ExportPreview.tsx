import React from 'react'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import type { InterestScore, LeagueTemplate, TemplatinessStats } from 'api/league'
import type { LeagueTransferStats } from 'types/fpl/transfers'
import { resolveLeagueTeamCount } from 'utils/leagueTeamCount'
import CaptainsBroadcast from 'components/broadcast/Captains'
import ChipsBroadcast from 'components/broadcast/Chips'
import TemplateBroadcast from 'components/broadcast/Template'
import TransfersSummary from 'components/structure/TransfersSummary'
import InterestScoreCard from 'components/structure/InterestScoreCard'
import SectionCard from 'components/structure/SectionCard'
import ExportShell from 'components/export/ExportShell'

interface ExportPreviewProps {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  totalTeams: number
  isDarkMode?: boolean
  shirtImages?: Record<number, string>
  gkShirtImages?: Record<number, string>
  interest?: InterestScore | null
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
  transferStats?: LeagueTransferStats | null
}

const column: React.CSSProperties = { flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 28 }

const ExportPreview: React.FC<ExportPreviewProps> = ({
  leagueName,
  gameweek,
  captains,
  chips,
  totalTeams,
  isDarkMode = false,
  interest,
  leagueTemplate,
  templatiness,
  transferStats,
}) => {
  const leagueSize = resolveLeagueTeamCount(totalTeams, captains)

  return (
    <ExportShell id="export-preview" leagueName={leagueName} subtitle={`Gameweek ${gameweek} · Preview`} isDarkMode={isDarkMode}>
      <div style={{ display: 'flex', gap: 36, alignItems: 'flex-start' }}>
        <div style={column}>
          <SectionCard title="Captains">
            <CaptainsBroadcast captains={captains} totalTeams={leagueSize} gameweek={gameweek} />
          </SectionCard>
          {transferStats ? (
            <SectionCard title="Transfers">
              <TransfersSummary stats={transferStats} totalTeams={leagueSize} />
            </SectionCard>
          ) : null}
        </div>
        <div style={column}>
          {interest ? <InterestScoreCard interest={interest} /> : null}
          {leagueTemplate?.players?.length ? (
            <SectionCard title="League Template XI">
              <TemplateBroadcast template={leagueTemplate} templatiness={templatiness ?? null} totalTeams={leagueSize} />
            </SectionCard>
          ) : null}
        </div>
      </div>
      {/* Chips across the full width keeps the two columns level */}
      <div style={{ marginTop: 28 }}>
        <SectionCard title="Chips">
          <ChipsBroadcast chips={chips} totalTeams={leagueSize} wide />
        </SectionCard>
      </div>
    </ExportShell>
  )
}

export default ExportPreview
