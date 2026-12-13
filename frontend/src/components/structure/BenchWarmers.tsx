import React from 'react'
import { Box, Typography } from '@mui/material'
import type { GwSummaryTeam } from 'api/league'
import { GafferIcon, SheepIcon } from 'components/structure/CharacterIcons'
import CharacterRow from 'components/structure/CharacterRow'
import SectionCard from 'components/structure/SectionCard'

interface Props {
  gaffer: GwSummaryTeam | null | undefined
  sheep: GwSummaryTeam | null | undefined
}

const BenchWarmers: React.FC<Props> = ({ gaffer, sheep }) => (
  <SectionCard title="Bench Watch">
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      {gaffer ? (
        <CharacterRow
          icon={<GafferIcon size={44} />}
          label="The Gaffer"
          accent="#2e7d32"
          title={gaffer.entry_name || '—'}
          subtitle={gaffer.manager_name}
          value={gaffer.points}
          valueLabel="on bench"
        />
      ) : null}
      {sheep ? (
        <CharacterRow
          icon={<SheepIcon size={44} />}
          label="The Sheep"
          accent="#B43631"
          title={sheep.entry_name || '—'}
          subtitle={sheep.manager_name}
          value={sheep.points}
          valueLabel="on bench"
        />
      ) : (
        <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', opacity: 0.75 }}>
          No sheep this GW, nobody left points on the bench
        </Typography>
      )}
    </Box>
  </SectionCard>
)

export default BenchWarmers
