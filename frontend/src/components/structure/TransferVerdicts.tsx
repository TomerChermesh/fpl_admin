import React from 'react'
import { Box, Typography } from '@mui/material'
import type { GwTransferVerdict } from 'api/league'
import { CHARACTER_ACCENT, OracleIcon, OwnGoalIcon } from 'components/structure/CharacterIcons'
import CharacterRow from 'components/structure/CharacterRow'
import SectionCard from 'components/structure/SectionCard'
import { colors } from 'constants/colors'
import { signedPoints, verdictSubtitle } from 'utils/transferVerdict'

interface Props {
  hero: GwTransferVerdict | null
  flop: GwTransferVerdict | null
  /** Rows only, no card: the phone Awards tab puts them in its own card */
  bare?: boolean
}

const TransferVerdicts: React.FC<Props> = ({ hero, flop, bare = false }) => {
  const rows = hero || flop ? (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: bare ? 0 : 1.5 }}>
        {hero ? (
          <CharacterRow
            index={2}
            icon={<OracleIcon size={40} />}
            label="The Oracle"
            accent={CHARACTER_ACCENT.oracle}
            title={hero.entry_name || '—'}
            subtitle={verdictSubtitle(hero, true)}
            subtitleLines={2}
            value={signedPoints(hero.points)}
            valueColor="#2e7d32"
            valueLabel="net pts"
          />
        ) : null}
        {flop ? (
          <CharacterRow
            index={3}
            icon={<OwnGoalIcon size={40} />}
            label="The Own Goal"
            accent={CHARACTER_ACCENT.ownGoal}
            title={flop.entry_name || '—'}
            subtitle={verdictSubtitle(flop, false)}
            subtitleLines={2}
            value={signedPoints(flop.points)}
            valueColor={colors.CARMINE_RED}
            valueLabel="net pts"
          />
        ) : null}
      </Box>
    ) : (
      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', opacity: 0.75 }}>
        No transfers to judge this GW
      </Typography>
    )
  return bare ? rows : <SectionCard title="Transfer Verdict">{rows}</SectionCard>
}

export default TransferVerdicts
