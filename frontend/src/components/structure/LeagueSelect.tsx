import React from 'react'
import { MenuItem, Select, Typography } from '@mui/material'
import type { ClassicLeague } from 'types/fpl/leagues'

interface LeagueSelectProps {
  id?: string
  leagues: ClassicLeague[]
  selectedLeague: ClassicLeague | null
  setSelectedLeague: (league: ClassicLeague | null) => void
}

const LeagueSelect: React.FC<LeagueSelectProps> = ({
  id,
  leagues,
  selectedLeague,
  setSelectedLeague,
}) => {
  return (
    <Select
      id={id}
      value={selectedLeague?.id ?? ''}
      onChange={(e): void => {
        const id: number = Number(e.target.value)
        const league: ClassicLeague | null = leagues.find((l): boolean => l.id === id) ?? null
        setSelectedLeague(league)
      }}
      fullWidth
      size='small'
      sx={{
        // The chosen item renders inside the field: keep it clear of the arrow
        '& .MuiSelect-select .MuiTypography-root': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        '& .MuiSelect-select': {
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          fontFamily: 'PremierLeagueRegular',
          fontSize: { xs: '0.75rem', sm: '0.875rem' },
        },
      }}
    >
      {leagues.map(league => (
        <MenuItem key={league.id} value={league.id}>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueRegular',
              fontSize: { xs: '0.75rem', sm: '0.875rem' }
            }}>
            {league.name}
          </Typography>
        </MenuItem>
      ))}
    </Select>
  )
}

export default LeagueSelect
