import React from 'react'
import { Box, Button, Paper, Typography } from '@mui/material'
import type { ClassicLeague } from 'types/fpl/leagues'
import type { TeamData } from 'types/fpl/teams'
import type { PlayerSummary } from 'types/fpl/elements'
import LeagueSelect from 'components/structure/LeagueSelect'
import GWSelect from 'components/structure/GWSelect'
import ExcludePlayersAutocomplete from './ExcludePlayersAutocomplete'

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
              sx={{ fontSize: { xs: '0.875rem', sm: '1.25rem', md: '1.5rem' } }}
            >
              {userTeamData.name} {iso2ToFlag(userTeamData.player_region_iso_code_short)}
            </Typography>
            <Typography
              variant='h6'
              fontFamily='PremierLeagueBold'
              sx={{ alignItems: 'middle', fontSize: { xs: '0.75rem', sm: '0.875rem', md: '1rem' }, mt: 0.5 }}
            >
              {userTeamData.player_first_name} {userTeamData.player_last_name}{' '}
              <span style={{ opacity: 0.65 }}>| {userTeamData.years_active} years pro</span>
            </Typography>
            <Typography
              variant='body1'
              fontFamily='PremierLeagueRegular'
              sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.9rem' }, mt: 0.75 }}
            >
              <b>Season Rank: </b> {formatNumber(userTeamData.summary_overall_rank)}
            </Typography>
            <Typography
              variant='body1'
              fontFamily='PremierLeagueRegular'
              sx={{ fontSize: { xs: '0.7rem', sm: '0.8rem', md: '0.9rem' } }}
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

      <LeagueSelect
        leagues={leagues}
        selectedLeague={selectedLeague}
        setSelectedLeague={setSelectedLeague}
        isMobile={isMobile}
      />

      <GWSelect
        gws={gws}
        selectedGW={selectedGW}
        setSelectedGW={setSelectedGW}
        isMobile={isMobile}
      />

      <ExcludePlayersAutocomplete
        excludedPlayers={excludedPlayers}
        setExcludedPlayers={setExcludedPlayers}
        isMobile={isMobile}
      />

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
