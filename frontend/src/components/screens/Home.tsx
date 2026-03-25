import { useMediaQuery, useTheme, Box, Container, Grid, Paper, Typography } from '@mui/material'
import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from 'types/store'
import type { TeamData } from 'types/fpl/teams'
import { getLeagueCaptains, getLeagueChips, getLeagueInsights } from 'api/league'
import type { Captain, PlayerSummary } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import CaptainsGrid from 'components/structure/CaptainsGrid'
import ChipsGrid from 'components/structure/ChipsGrid'
import LeagueInsightsGrid from 'components/structure/LeagueInsightsGrid'
import SidebarPanel from 'components/structure/SidebarPanel'
import type { ClassicLeague } from '../../types/fpl/leagues'


const Home: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const userTeamData: TeamData | null = useSelector((state: RootState) => state.user.teamData)

  const leagues: ClassicLeague[] =
    userTeamData?.leagues.classic
      ?.filter((l: any): boolean => l.league_type === 'x')
      .sort((a: any, b: any) => a.name.localeCompare(b.name)) ?? []

  const gws: number[] = [...(userTeamData?.entered_events ?? [])].sort((a: number, b: number) => b - a)

  const [selectedLeague, setSelectedLeague] = useState<ClassicLeague | null>(leagues.length > 0 ? leagues[0] as ClassicLeague : null)
  const [selectedGW, setSelectedGW] = useState<string>(gws.length > 0 ? gws[0].toString() : '')
  const [excludedPlayers, setExcludedPlayers] = useState<PlayerSummary[]>([])

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [captains, setCaptains] = useState<Captain[]>([])
  const [chips, setChips] = useState<Chip[]>([])
  const [insights, setInsights] = useState<any | null>(null)


  const handleCalculate = async () => {
    if (!selectedLeague || !selectedGW) return
    setLoading(true)
    setError('')
    try {
      const leagueId: number = Number(selectedLeague.id)
      const gwId: number = Number(selectedGW)
      const excludedIds: number[] = excludedPlayers.map(p => p.id)

      const [captainsRes, chipsRes, insightsRes] = await Promise.all([
          getLeagueCaptains(leagueId, gwId, excludedIds),
          getLeagueChips(leagueId, gwId),
          getLeagueInsights(leagueId, gwId)
        ])


      if (!captainsRes) throw new Error('No captains data')
      if (!chipsRes) throw new Error('No chips data')
      if (!insightsRes) throw new Error('No insights data')

      setCaptains(captainsRes)
      setChips(chipsRes)
      setInsights(insightsRes)
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch')
      setCaptains([])
      setChips([])
      setInsights([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container
      maxWidth={false}
      sx={{
        mt: { xs: 2, sm: 4 },
        px: { xs: 1, sm: 2, md: 3 },
        pb: { xs: 2, sm: 4 }
      }}
    >
      <Grid container spacing={{ xs: 2, sm: 3 }}>
        <Grid item xs={12} sm={3}>
          <SidebarPanel
            userTeamData={userTeamData}
            leagues={leagues}
            gws={gws}
            selectedLeague={selectedLeague}
            setSelectedLeague={setSelectedLeague}
            selectedGW={selectedGW}
            setSelectedGW={setSelectedGW}
            excludedPlayers={excludedPlayers}
            setExcludedPlayers={setExcludedPlayers}
            onCalculate={handleCalculate}
            isMobile={isMobile}
          />
        </Grid>

        <Grid item xs={12} sm={9}>
          <Box sx={{ display: 'flex', gap: { xs: 2, sm: 3 }, flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start' }}>
            <Paper sx={{ flex: 1, pt: { xs: 1.5, sm: 2 }, px: { xs: 0, sm: 2 }, pb: 0, minWidth: 0, minHeight: 260, width: { xs: '100%', sm: 'auto' }, overflow: 'hidden' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, px: { xs: 1.5, sm: 0 } }}>
                <Typography
                  variant='h6'
                  sx={{
                    fontFamily: 'PremierLeagueBold',
                    fontSize: { xs: '1rem', sm: '1.25rem' }
                  }}
                >
                  Captains
                </Typography>
                {selectedLeague?.name && selectedGW && captains.length > 0 && (
                  <CaptainsGrid
                    captains={captains}
                    loading={loading}
                    totalTeams={selectedLeague.rank_count ?? 0}
                    leagueName={selectedLeague.name}
                    gameweek={selectedGW}
                    chips={chips}
                    showHeaderButton={true}
                  />
                )}
              </Box>
              {error ? (
                <Typography color='error' sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                  {error}
                </Typography>
              ) : (
                <CaptainsGrid
                  captains={captains}
                  loading={loading}
                  totalTeams={selectedLeague?.rank_count ?? 0}
                  leagueName={selectedLeague?.name}
                  gameweek={selectedGW}
                  chips={chips}
                />
              )}
            </Paper>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 2 }, width: isMobile ? '100%' : 380 }}>
              <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Typography
                  variant='h6'
                  fontFamily='PremierLeagueBold'
                  sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, mb: 1 }}
                >
                  Chips
                </Typography>
                {error ? (
                  <Typography color='error' sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    {error}
                  </Typography>
                ) : (
                  <ChipsGrid chips={chips} loading={loading} totalTeams={selectedLeague?.rank_count ?? 0} />
                )}
              </Paper>
              <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
                <Typography
                  variant='h6'
                  sx={{
                    mb: 1,
                    fontFamily: 'PremierLeagueBold',
                    fontSize: { xs: '1rem', sm: '1.25rem' }
                  }}
                >
                  Insights
                </Typography>
                {error ? (
                  <Typography color='error' sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}>
                    {error}
                  </Typography>
                ) : (
                  <LeagueInsightsGrid insights={insights}/>
                )}
              </Paper>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Container>
  )
}

export default Home
