import { useMediaQuery, useTheme, Box, Container, Grid, Paper, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from 'types/store'
import type { TeamData } from 'types/fpl/teams'
import { getLeagueAll } from 'api/league'
import type { InterestScore } from 'api/league'
import type { Captain, PlayerSummary } from 'types/fpl/elements'
import type { TeamSummary } from 'types/fpl/teams'
import type { Chip } from 'types/fpl/chips'
import type { LeagueTransferStats } from 'types/fpl/transfers'
import CaptainsGrid from 'components/structure/CaptainsGrid'
import ChipsGrid from 'components/structure/ChipsGrid'
import InterestScoreCard from 'components/structure/InterestScoreCard'
import SidebarPanel from 'components/structure/SidebarPanel'
import RightPanelOverlay from 'components/structure/RightPanelOverlay'
import type { ClassicLeague } from '../../types/fpl/leagues'
import { buildCacheKey, getCachedInsights, setCachedInsights } from 'utils/insightsCache'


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
  const [excludedTeams, setExcludedTeams] = useState<TeamSummary[]>([])

  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [captains, setCaptains] = useState<Captain[]>([])
  const [chips, setChips] = useState<Chip[]>([])
  const [transferStats, setTransferStats] = useState<LeagueTransferStats | null>(null)
  const [interest, setInterest] = useState<InterestScore | null>(null)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)
  const [fromCache, setFromCache] = useState<boolean>(false)

  useEffect(() => {
    if (!selectedLeague || !selectedGW || !userTeamData) {
      setCaptains([])
      setChips([])
      setTransferStats(null)
      setError('')
      setLastUpdated(null)
      setFromCache(false)
      return
    }
    const excludedIds = excludedPlayers.map(p => p.id)
    const excludedTeamIds = excludedTeams.map(t => t.id)
    const cacheKey = buildCacheKey(userTeamData.id, Number(selectedLeague.id), Number(selectedGW), excludedIds, excludedTeamIds)
    const cached = getCachedInsights(cacheKey)
    if (cached) {
      setCaptains(cached.captains)
      setChips(cached.chips)
      setTransferStats(cached.transfers)
      setInterest(cached.interest ?? null)
      setLastUpdated(cached.timestamp)
      setFromCache(true)
      setError('')
    } else {
      setCaptains([])
      setChips([])
      setTransferStats(null)
      setInterest(null)
      setError('')
      setLastUpdated(null)
      setFromCache(false)
    }
  }, [selectedLeague?.id, selectedGW])

  const handleCalculate = async (forceRefresh = false) => {
    if (!selectedLeague || !selectedGW || !userTeamData) return

    const leagueId: number = Number(selectedLeague.id)
    const gwId: number = Number(selectedGW)
    const excludedIds: number[] = excludedPlayers.map(p => p.id)
    const excludedTeamIds: number[] = excludedTeams.map(t => t.id)
    const cacheKey = buildCacheKey(userTeamData.id, leagueId, gwId, excludedIds, excludedTeamIds)

    if (!forceRefresh) {
      const cached = getCachedInsights(cacheKey)
      if (cached) {
        setCaptains(cached.captains)
        setChips(cached.chips)
        setTransferStats(cached.transfers)
        setInterest(cached.interest ?? null)
        setLastUpdated(cached.timestamp)
        setFromCache(true)
        return
      }
    }

    setLoading(true)
    setError('')
    setFromCache(false)
    try {
      const result = await getLeagueAll(leagueId, gwId, excludedIds, excludedTeamIds)
      if (!result) throw new Error('No GW data')

      setCaptains(result.captains)
      setChips(result.chips)
      setTransferStats(result.transfers)
      setInterest(result.interest ?? null)
      setCachedInsights(cacheKey, result)
      setLastUpdated(Date.now())
    } catch (e: any) {
      setError(e?.message || 'Failed to fetch')
      setCaptains([])
      setChips([])
      setTransferStats(null)
      setInterest(null)
      setLastUpdated(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Container
      maxWidth={false}
      sx={{
        mt: { xs: 2, sm: 3 },
        px: { xs: 1, sm: 2 },
        pb: { xs: 2, sm: 4 }
      }}
    >
      <Grid container spacing={{ xs: 2, sm: 2 }}>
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
            excludedTeams={excludedTeams}
            setExcludedTeams={setExcludedTeams}
            onCalculate={handleCalculate}
            isMobile={isMobile}
            lastUpdated={lastUpdated}
            fromCache={fromCache}
          />
        </Grid>

        <Grid item xs={12} sm={9}>
          {(loading || captains.length === 0 || error) ? (
            <Paper sx={{ width: '100%' }}>
              <RightPanelOverlay loading={loading} hasData={captains.length > 0} error={error} />
            </Paper>
          ) : (
            <Box sx={{ display: 'flex', gap: { xs: 2, sm: 2 }, flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start' }}>
                <Paper sx={{ flex: 1, pt: { xs: 1.5, sm: 2 }, px: { xs: 1.5, sm: 2 }, pb: 0, minWidth: 0, minHeight: 260, width: isMobile ? '100%' : 'auto' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography
                      variant='h6'
                      sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1rem', sm: '1.25rem' } }}
                    >
                      Captains
                    </Typography>
                    {selectedLeague?.name && selectedGW && (
                      <CaptainsGrid
                        captains={captains}
                        loading={false}
                        totalTeams={selectedLeague.rank_count ?? 0}
                        leagueName={selectedLeague.name}
                        gameweek={selectedGW}
                        chips={chips}
                        interest={interest}
                        showHeaderButton={true}
                      />
                    )}
                  </Box>
                  <CaptainsGrid
                    captains={captains}
                    loading={false}
                    totalTeams={selectedLeague?.rank_count ?? 0}
                    leagueName={selectedLeague?.name}
                    gameweek={selectedGW}
                    chips={chips}
                  />
                </Paper>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 2, sm: 2 }, width: isMobile ? '100%' : 380 }}>
                  <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
                    <Typography variant='h6' fontFamily='PremierLeagueBold' sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, mb: 1 }}>
                      Chips
                    </Typography>
                    <ChipsGrid chips={chips} loading={false} totalTeams={selectedLeague?.rank_count ?? 0} />
                  </Paper>
                  <Paper sx={{ p: { xs: 1.5, sm: 2 } }}>
                    <Typography variant='h6' fontFamily='PremierLeagueBold' sx={{ fontSize: { xs: '1rem', sm: '1.25rem' }, mb: 1.5 }}>
                      GW Interest Score
                    </Typography>
                    <InterestScoreCard interest={interest} loading={loading} />
                  </Paper>
                </Box>
              </Box>
          )}
        </Grid>
      </Grid>
    </Container>
  )
}

export default Home
