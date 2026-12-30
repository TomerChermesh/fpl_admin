import React, { useEffect, useState } from 'react'
import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  TextField,
  Typography,
} from '@mui/material'
import type { PlayerSummary } from 'types/fpl/elements'
import { getPlayers } from 'api/league'
import { filterPlayers } from 'utils/players'
import { shirtImageSrc } from 'utils/shirtSrc'
import { colors } from 'constants/colors'

interface ExcludePlayersAutocompleteProps {
  id?: string
  excludedPlayers: PlayerSummary[]
  setExcludedPlayers: (players: PlayerSummary[]) => void
  isMobile: boolean
}

const ExcludePlayersAutocomplete: React.FC<ExcludePlayersAutocompleteProps> = ({
  id,
  excludedPlayers,
  setExcludedPlayers,
  isMobile,
}) => {
  const [allPlayers, setAllPlayers] = useState<PlayerSummary[]>([])

  useEffect(() => {
    getPlayers().then(players => {
      const unique = Array.from(new Map(players.map(p => [String(p.id), p])).values())
      setAllPlayers(unique)
    })
  }, [])

  return (
    <Autocomplete
      id={id}
      multiple
      disableCloseOnSelect
      options={allPlayers}
      value={excludedPlayers}
      onChange={(_, newValue) => setExcludedPlayers(newValue)}
      getOptionLabel={option => option.name}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      filterOptions={filterPlayers}
      size='small'
      renderInput={params => (
        <TextField
          {...params}
          placeholder={excludedPlayers.length === 0 ? 'Search players…' : ''}
          size='small'
          slotProps={{
            ...params.slotProps,

            input: {
              ...params.slotProps.input,
              style: {
                fontFamily: 'PremierLeagueRegular',
                fontSize: isMobile ? '0.75rem' : '0.875rem',
              },
            }
          }}
        />
      )}
      renderOption={(props, option, { selected }) => {
        const { key: _key, ...restProps } = props as any
        return (
          <Box
            component='li'
            key={option.id}
            {...restProps}
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Checkbox checked={selected} size='small' sx={{ p: 0.5 }} />
            <Box
              component='img'
              src={shirtImageSrc(option.team_id)}
              alt={option.team_name}
              sx={{ width: 20, height: 24, objectFit: 'contain', flexShrink: 0 }}
            />
            <Typography
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: '0.875rem'
              }}>
              {option.name}
            </Typography>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: '0.75rem',
                color: 'text.secondary',
                ml: 'auto'
              }}>
              {option.team_name}
            </Typography>
          </Box>
        )
      }}
      renderValue={(tagValue, getItemProps) =>
        tagValue.length <= 2 ? (
          tagValue.map((option, index) => {
            const { key, ...tagProps } = getItemProps({ index })
            return (
              <Chip
                key={key}
                {...tagProps}
                size='small'
                avatar={
                  <Box
                    component='img'
                    src={shirtImageSrc(option.team_id)}
                    alt={option.team_name}
                    sx={{ width: 16, height: 20, objectFit: 'contain' }}
                  />
                }
                label={
                  <Typography
                    sx={{
                      fontFamily: 'PremierLeagueRegular',
                      fontSize: '0.75rem'
                    }}>
                    {option.name}
                  </Typography>
                }
              />
            )
          })
        ) : (
          <Box sx={{ display: 'flex', backgroundColor: '#f0f0f0', borderRadius: 3, alignItems: 'center', gap: 0.25, ml: 0.5 }}>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: '0.8em',
                color: colors.ALMOST_BLACK,
                lineHeight: 1,
                p: 1
              }}>
              {tagValue.length} players excluded
            </Typography>
          </Box>
        )
      }
    />
  )
}

export default ExcludePlayersAutocomplete
