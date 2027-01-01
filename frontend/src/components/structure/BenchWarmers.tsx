import React from 'react'
import { Box, Typography } from '@mui/material'
import type { GwSummaryTeam } from 'api/league'
import { CHARACTER_ACCENT, GafferIcon, SheepIcon } from 'components/structure/CharacterIcons'
import CharacterRow from 'components/structure/CharacterRow'
import SectionCard from 'components/structure/SectionCard'

interface Props {
  gaffer: GwSummaryTeam | null | undefined
  sheep: GwSummaryTeam | null | undefined
  /** Rows only, no card: the phone Awards tab puts them in its own card */
  bare?: boolean
}

const BenchWarmers: React.FC<Props> = ({ gaffer, sheep, bare = false }) => {
  const rows = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: bare ? 0 : 1.5 }}>
      {gaffer ? (
        <CharacterRow
          index={0}
          icon={<GafferIcon size={40} />}
          label="The Gaffer"
          accent={CHARACTER_ACCENT.gaffer}
          title={gaffer.entry_name || '—'}
          subtitle={gaffer.manager_name}
          value={gaffer.points}
          valueLabel="on bench"
        />
      ) : null}
      {sheep ? (
        <CharacterRow
          index={1}
          icon={<SheepIcon size={40} />}
          label="The Sheep"
          accent={CHARACTER_ACCENT.sheep}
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
  )
  return bare ? rows : <SectionCard title="Bench Watch">{rows}</SectionCard>
}

export default BenchWarmers
