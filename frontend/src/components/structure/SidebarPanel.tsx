import React, { useEffect, useState } from 'react'
import {
  Autocomplete,
  Box,
  Button,
  Chip,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
} from '@mui/material'
import type { ClassicLeague } from 'types/fpl/leagues'
import type { TeamData } from 'types/fpl/teams'
import type { PlayerSummary } from 'types/fpl/elements'
import { getPlayers } from 'api/league'
import { BASE_FPL_URL } from 'constants/api'

interface SidebarPanelProps {
  userTeamData: TeamData | null
  leagues: ClassicLeague[]
  gws: number[]
  selectedLeague: ClassicLeague | null
  setSelectedLeague: (league: ClassicLeague | null) => void
  selectedGW: string
  setSelectedGW: (gw: string) => void
  excludedPlayers: PlayerSummary[]
  setExcludedPlayers: (players: PlayerSummary[]) => void
  onCalculate: () => void
  isMobile: boolean
}

const iso2ToFlag = (iso2?: string): string => {
  if (!iso2) return ''
  const code: string = iso2.toUpperCase().replace(/[^A-Z]/g, '')
  if (code.length !== 2) return ''
  return String.fromCodePoint(...code.split('').map(c => 127397 + c.charCodeAt(0)))
}

const formatNumber = (n: number): string => new Intl.NumberFormat().format(n)

const SidebarPanel: React.FC<SidebarPanelProps> = ({
  userTeamData,
  leagues,
  gws,
  selectedLeague,
  setSelectedLeague,
  selectedGW,
  setSelectedGW,
  excludedPlayers,
  setExcludedPlayers,
  onCalculate,
  isMobile,
}) => {
  const [allPlayers, setAllPlayers] = useState<PlayerSummary[]>([])

  useEffect(() => {
    getPlayers().then(setAllPlayers)
  }, [])

  return (
    <>
      {/* Team Info Card */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
        {userTeamData ? (
          <>
            <Typography
              variant='h4'
              fontWeight='bold'
              fontFamily='PremierLeagueHeavy'
              sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem', md: '2.125rem' } }}
            >
              {userTeamData.name} {iso2ToFlag(userTeamData.player_region_iso_code_short)}
            </Typography>
            <Typography
              variant='h6'
              fontFamily='PremierLeagueBold'
              sx={{ fontSize: { xs: '0.875rem', sm: '1rem', md: '1.25rem' }, mt: 0.5 }}
            >
              {userTeamData.player_first_name} {userTeamData.player_last_name} |{' '}
              {userTeamData.years_active} years pro
            </Typography>
            <Typography
              variant='body1'
              fontFamily='PremierLeagueRegular'
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, mt: 1 }}
            >
              <b>Season Rank: </b> {formatNumber(userTeamData.summary_overall_rank)}
            </Typography>
            <Typography
              variant='body1'
              fontFamily='PremierLeagueRegular'
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' } }}
            >
              <b>Season Points:</b> {formatNumber(userTeamData.summary_overall_points)}
            </Typography>
          </>
        ) : (
          <Box sx={{ textAlign: 'center', py: 1 }}>
            <Typography
              variant='h6'
              fontFamily='PremierLeagueBold'
              sx={{ mb: 1, fontSize: { xs: '1rem', sm: '1.25rem' } }}
            >
              No Team Loaded
            </Typography>
            <Typography
              variant='body1'
              fontFamily='PremierLeagueRegular'
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              Return to the sign-in page to enter your FPL Team ID.
            </Typography>
            <Typography
              variant='body1'
              fontFamily='PremierLeagueRegular'
              sx={{ mt: 1, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              (or click the website logo)
            </Typography>
          </Box>
        )}
      </Paper>

      {/* Leagues Card */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
        <Typography
          variant='subtitle1'
          fontFamily='PremierLeagueBold'
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, mb: 1 }}
        >
          Leagues
        </Typography>
        <Select
          value={selectedLeague?.id ?? ''}
          onChange={(e): void => {
            const id: number = Number(e.target.value)
            const league: ClassicLeague | null =
              leagues.find((l): boolean => l.id === id) ?? null
            setSelectedLeague(league)
          }}
          fullWidth
          size={isMobile ? 'small' : 'medium'}
        >
          {leagues.map(league => (
            <MenuItem key={league.id} value={league.id}>
              <Typography
                fontFamily='PremierLeagueRegular'
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                {league.name}
              </Typography>
            </MenuItem>
          ))}
        </Select>
      </Paper>

      {/* GW Card */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
        <Typography
          variant='subtitle1'
          fontFamily='PremierLeagueBold'
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, mb: 1 }}
        >
          GW
        </Typography>
        <Select
          value={selectedGW}
          onChange={e => setSelectedGW(e.target.value)}
          fullWidth
          size={isMobile ? 'small' : 'medium'}
        >
          {gws.map(gw => (
            <MenuItem key={gw} value={gw.toString()}>
              <Typography
                fontFamily='PremierLeagueRegular'
                sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                GW {gw}
              </Typography>
            </MenuItem>
          ))}
        </Select>
      </Paper>

      {/* Exclude Players Card */}
      <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
        <Typography
          variant='subtitle1'
          fontFamily='PremierLeagueBold'
          sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, mb: 1 }}
        >
          Exclude Players
        </Typography>
        <Autocomplete
          multiple
          disableCloseOnSelect
          options={allPlayers}
          value={excludedPlayers}
          onChange={(_, newValue) => setExcludedPlayers(newValue)}
          getOptionLabel={option => option.name}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          size={isMobile ? 'small' : 'medium'}
          renderInput={params => (
            <TextField
              {...params}
              placeholder={excludedPlayers.length === 0 ? 'Search players…' : ''}
              size={isMobile ? 'small' : 'medium'}
              InputProps={{
                ...params.InputProps,
                style: { fontFamily: 'PremierLeagueRegular', fontSize: isMobile ? '0.75rem' : '0.875rem' },
              }}
            />
          )}
          renderOption={(props, option) => {
            const { key, ...restProps } = props as any
            return (
              <Box component='li' key={key} {...restProps} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  component='img'
                  src={`${BASE_FPL_URL}/shirt/${option.team_code}`}
                  alt={option.team_name}
                  sx={{ width: 20, height: 24, objectFit: 'contain', flexShrink: 0 }}
                />
                <Typography fontFamily='PremierLeagueRegular' sx={{ fontSize: '0.875rem' }}>
                  {option.name}
                </Typography>
                <Typography
                  fontFamily='PremierLeagueRegular'
                  sx={{ fontSize: '0.75rem', color: 'text.secondary', ml: 'auto' }}
                >
                  {option.team_name}
                </Typography>
              </Box>
            )
          }}
          renderTags={(tagValue, getTagProps) =>
            tagValue.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index })
              return (
                <Chip
                  key={key}
                  {...tagProps}
                  size='small'
                  avatar={
                    <Box
                      component='img'
                      src={`${BASE_FPL_URL}/shirt/${option.team_code}`}
                      alt={option.team_name}
                      sx={{ width: 16, height: 20, objectFit: 'contain' }}
                    />
                  }
                  label={
                    <Typography fontFamily='PremierLeagueRegular' sx={{ fontSize: '0.75rem' }}>
                      {option.name}
                    </Typography>
                  }
                />
              )
            })
          }
        />
      </Paper>

      {/* Get Insights Button */}
      <Box sx={{ mt: 1 }}>
        <Button
          variant='contained'
          onClick={onCalculate}
          fullWidth
          sx={{
            fontFamily: 'PremierLeagueBold',
            bgcolor: '#2e7d32',
            color: '#fff',
            '&:hover': { bgcolor: '#1b5e20' },
            fontSize: { xs: '0.875rem', sm: '1rem' },
            py: { xs: 1, sm: 1.5 },
          }}
        >
          Get Insights
        </Button>
      </Box>
    </>
  )
}

export default SidebarPanel

