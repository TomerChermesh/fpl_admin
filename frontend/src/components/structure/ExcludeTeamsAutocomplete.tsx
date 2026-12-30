import React, { useEffect, useState } from 'react'
import {
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  TextField,
  Typography,
} from '@mui/material'
import type { TeamSummary } from 'types/fpl/teams'
import { getTeams } from 'api/league'
import { shirtImageSrc } from 'utils/shirtSrc'
import { colors } from 'constants/colors'

interface ExcludeTeamsAutocompleteProps {
  id?: string
  excludedTeams: TeamSummary[]
  setExcludedTeams: (teams: TeamSummary[]) => void
  isMobile: boolean
}

const ExcludeTeamsAutocomplete: React.FC<ExcludeTeamsAutocompleteProps> = ({
  id,
  excludedTeams,
  setExcludedTeams,
  isMobile,
}) => {
  const [allTeams, setAllTeams] = useState<TeamSummary[]>([])

  useEffect(() => {
    getTeams().then(teams => setAllTeams(teams))
  }, [])

  return (
    <Autocomplete
      id={id}
      multiple
      disableCloseOnSelect
      options={allTeams}
      value={excludedTeams}
      onChange={(_, newValue) => setExcludedTeams(newValue)}
      getOptionLabel={option => option.short_name}
      isOptionEqualToValue={(option, value) => option.id === value.id}
      size='small'
      renderInput={params => (
        <TextField
          {...params}
          placeholder={excludedTeams.length === 0 ? 'Search teams…' : ''}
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
              src={shirtImageSrc(option.id)}
              alt={option.short_name}
              sx={{ width: 20, height: 24, objectFit: 'contain', flexShrink: 0 }}
            />
            <Typography
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: '0.875rem'
              }}>
              {option.short_name}
            </Typography>
          </Box>
        )
      }}
      renderValue={(tagValue) =>
        tagValue.length <= 1 ? (
          <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'nowrap' }}>
            {tagValue.map(option => (
              <Chip
                key={option.id}
                size='small'
                onDelete={() => setExcludedTeams(excludedTeams.filter(t => t.id !== option.id))}
                avatar={
                  <Box
                    component='img'
                    src={shirtImageSrc(option.id)}
                    alt={option.short_name}
                    sx={{ width: 14, height: 18, objectFit: 'contain' }}
                  />
                }
                label={
                  <Typography
                    sx={{
                      fontFamily: 'PremierLeagueRegular',
                      fontSize: '0.75rem'
                    }}>
                    {option.short_name}
                  </Typography>
                }
              />
            ))}
          </Box>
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
              {tagValue.length} teams excluded
            </Typography>
          </Box>
        )
      }
    />
  )
}

export default ExcludeTeamsAutocomplete
