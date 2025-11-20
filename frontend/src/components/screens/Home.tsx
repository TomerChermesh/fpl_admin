import { useMediaQuery, useTheme, Box, Button, Container, Grid, MenuItem, Paper, Select, Typography } from '@mui/material'
import React, { useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from 'types/store'
import type { TeamData } from 'types/fpl/teams'
import { getLeagueCaptains, getLeagueChips, getLeagueInsights} from 'api/league'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import CaptainsGrid from 'components/structure/CaptainsGrid'
import ChipsGrid from 'components/structure/ChipsGrid'
import LeagueInsightsGrid from 'components/structure/LeagueInsightsGrid'
import type { ClassicLeague } from '../../types/fpl/leagues'


const Home: React.FC = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))

  const userTeamData: TeamData | null = useSelector((state: RootState) => state.user.teamData)
  const [method, setMethod] = useState<string>('without_vices')

  const leagues: ClassicLeague[] =
    userTeamData?.leagues.classic
      ?.filter((l: any): boolean => l.league_type === 'x')
      .sort((a: any, b: any) => a.name.localeCompare(b.name)) ?? []

  const gws: number[] = [...(userTeamData?.entered_events ?? [])].sort((a: number, b: number) => b - a)

  const [selectedLeague, setSelectedLeague] = useState<ClassicLeague | null>(leagues.length > 0 ? leagues[0] as ClassicLeague : null)
  const [selectedGW, setSelectedGW] = useState<string>(gws.length > 0 ? gws[0].toString() : '')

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

      const [captainsRes, chipsRes, insightsRes] = await Promise.all([
          getLeagueCaptains(leagueId, gwId),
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

  const iso2ToFlag = (iso2?: string) : string => {
    if (!iso2) return ''
    const code: string = iso2.toUpperCase().replace(/[^A-Z]/g, '')
    if (code.length !== 2) return ''
    return String.fromCodePoint(...code.split('').map(c => 127397 + c.charCodeAt(0)))
  }

  const formatNumber = (n: number) : string => new Intl.NumberFormat().format(n)

  return (
    <Container maxWidth={false} sx={{ mt: 4 }}>
      <Grid container spacing={3}>
        <Grid item xs={12} sm={3}>
          <Paper sx={{ p: 2, mb: 2 }}>
            {userTeamData ? (
              <>
                <Typography variant='h4' fontWeight='bold' fontFamily='PremierLeagueHeavy'>
                  {userTeamData.name} {iso2ToFlag(userTeamData.player_region_iso_code_short)}
                </Typography>
                <Typography variant='h6' fontFamily='PremierLeagueBold'>
                  {userTeamData.player_first_name} {userTeamData.player_last_name} | {userTeamData.years_active} years pro
                </Typography>
                <Typography variant='body1' fontFamily='PremierLeagueRegular'>
                  <b>Season Rank: </b> {formatNumber(userTeamData.summary_overall_rank)}
                </Typography>
                <Typography variant='body1' fontFamily='PremierLeagueRegular'>
                  <b>Season Points:</b> {formatNumber(userTeamData.summary_overall_points)}
                </Typography>
              </>
            ) : (
              <Box sx={{ textAlign: 'center', py: 1 }}>
                <Typography variant='h6' fontFamily='PremierLeagueBold' sx={{ mb: 1 }}>
                  No Team Loaded
                </Typography>
                <Typography variant='body1' fontFamily='PremierLeagueRegular'>
                  Return to the sign-in page to enter your FPL Team ID.
                </Typography>
                <Typography variant='body1' fontFamily='PremierLeagueRegular' sx={{ mt: 1 }}>
                  (or click the website logo)
                </Typography>
              </Box>
            )}
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant='subtitle1' fontFamily='PremierLeagueBold'>Leagues</Typography>
            <Select
              value={selectedLeague?.id ?? ''}
              onChange={(e): void => {
                const id: number = Number(e.target.value)
                const league: ClassicLeague | null = leagues.find((l): boolean => l.id === id) ?? null
                setSelectedLeague(league)
              }}
              fullWidth
            >
              {leagues.map((league) => (
                <MenuItem key={league.id} value={league.id}>
                  <Typography fontFamily='PremierLeagueRegular'>{league.name}</Typography>
                </MenuItem>
              ))}
            </Select>
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant='subtitle1' fontFamily='PremierLeagueBold'>GW</Typography>
            <Select value={selectedGW} onChange={(e) => setSelectedGW(e.target.value)} fullWidth>
              {gws.map((gw) => (
                <MenuItem key={gw} value={gw.toString()}>
                  <Typography fontFamily='PremierLeagueRegular'>GW {gw}</Typography>
                </MenuItem>
              ))}
            </Select>
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant='subtitle1' fontFamily='PremierLeagueBold'>Captains Method</Typography>
            <Select value={method} onChange={(e) => setMethod(e.target.value)} fullWidth>
              <MenuItem value='without_vices'>
                <Typography fontFamily='PremierLeagueRegular'>Without Vices</Typography>
              </MenuItem>
            </Select>
          </Paper>

          <Box sx={{ mt: 1 }}>
            <Button
              variant='contained'
              onClick={handleCalculate}
              fullWidth
              sx={{ fontFamily: 'PremierLeagueBold', bgcolor: '#2e7d32', color: '#fff', '&:hover': { bgcolor: '#1b5e20' } }}
            >
              Get Insights
            </Button>
          </Box>
        </Grid>

        <Grid item xs={12} sm={9}>
          <Box sx={{ display: 'flex', gap: 3, flexDirection: isMobile ? 'column' : 'row' }}>
            <Paper sx={{ flex: 1, p: 2, minWidth: 0 }}>
              <Typography variant='h6' sx={{ mb: 2, fontFamily: 'PremierLeagueBold' }}>Captains</Typography>
              {error ? (
                <Typography color='error'>{error}</Typography>
              ) : (
                <CaptainsGrid captains={captains} loading={loading} totalTeams={selectedLeague?.rank_count ?? 0} />
              )}
            </Paper>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, width: isMobile ? '100%' : 380 }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' fontFamily='PremierLeagueBold'>Chips</Typography>
                {error ? (
                  <Typography color='error'>{error}</Typography>
                ) : (
                  <ChipsGrid chips={chips} loading={loading} totalTeams={selectedLeague?.rank_count ?? 0} />
                )}
              </Paper>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' sx={{ mb: 2, fontFamily: 'PremierLeagueBold' }}>Insights</Typography>
                {error ? (
                  <Typography color='error'>{error}</Typography>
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
