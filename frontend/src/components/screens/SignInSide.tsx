import {
  Avatar,
  Box,
  CircularProgress,
  Divider,
  Grid,
  Link,
  List,
  ListItemButton,
  ListItemText,
  Paper,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { getTeamData, searchByName, type EntrySearchResult } from 'api/team'
import { colors } from 'constants/colors'
import { icons } from 'constants/mui'
import React, { type Dispatch, useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { NavigateFunction, useNavigate } from 'react-router-dom'
import { generalRoutes } from 'Routing'
import { setTeamData } from 'store/slices/userSlice'
import type { TeamData } from 'types/fpl/teams'
import { redirect } from 'utils/general'

type Mode = 'id' | 'name'

const DEBOUNCE_MS = { id: 500, name: 800 }

const SignInSide: React.FC = () => {
  const dispatch: Dispatch<any> = useDispatch()
  const navigate: NavigateFunction = useNavigate()

  const [mode, setMode] = useState<Mode>('id')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<EntrySearchResult[]>([])
  const [searching, setSearching] = useState(false)
  const [loggingIn, setLoggingIn] = useState(false)
  const [error, setError] = useState('')

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setResults([])
    setError('')
    if (!query.trim()) return

    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(async () => {
      setSearching(true)
      try {
        if (mode === 'id') {
          const id = parseInt(query.trim(), 10)
          if (isNaN(id)) { setError('Enter a valid number'); return }
          const team: TeamData = await getTeamData(id)
          if (team?.id) {
            setResults([{ entry: team.id, entry_name: team.name, player_name: `${team.player_first_name} ${team.player_last_name}` }])
          } else {
            setError('Team not found')
          }
        } else {
          if (query.trim().length < 2) return
          const found = await searchByName(query.trim())
          setResults(found)
          if (found.length === 0) setError('No teams found')
        }
      } catch { setError('Something went wrong') }
      finally { setSearching(false) }
    }, DEBOUNCE_MS[mode])

    return () => { if (debounceRef.current) clearTimeout(debounceRef.current) }
  }, [query, mode])

  const handleModeChange = (_: React.MouseEvent, newMode: Mode | null) => {
    if (!newMode) return
    setMode(newMode)
    setQuery('')
    setResults([])
    setError('')
  }

  const loginWith = async (entry: EntrySearchResult) => {
    setLoggingIn(true)
    setError('')
    try {
      const teamData: TeamData = await getTeamData(entry.entry)
      if (!teamData?.id) throw new Error()
      dispatch(setTeamData(teamData))
      redirect(navigate, generalRoutes.HOME)
    } catch { setError('Failed to sign in') }
    finally { setLoggingIn(false) }
  }

  return (
    <Grid container component='main' sx={{ height: '100%' }}>
      {/* Left panel */}
      <Grid
        item xs={12} sm={4} md={7}
        sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'center', p: { xs: 2, sm: 4, md: 6 }, pt: { xs: 4, sm: 6 } }}
      >
        <Box sx={{ maxWidth: 480, width: '100%', borderRadius: 3, p: { xs: 3, sm: 4 }, bgcolor: theme.palette.mode === 'dark' ? colors.ALMOST_BLACK : colors.WHITE, boxShadow: 6 }}>
          <Typography variant={isMobile ? 'h6' : 'h4'} fontFamily='PremierLeagueHeavy' sx={{ mb: 2, textAlign: { xs: 'center', sm: 'left' } }}>
            FPL Mini-League Insights
          </Typography>
          <Typography variant='body1' align='center' fontFamily='PremierLeagueRegular' sx={{ mb: 1.5 }}>⚽</Typography>
          <Typography variant='body1' align='center' fontFamily='PremierLeagueRegular' sx={{ mb: 1.5, fontSize: isMobile ? '0.9rem' : '1rem' }}>
            Get your FPL mini-league's Gameweek insights easily.
          </Typography>
          <Typography variant='body1' align='center' fontFamily='PremierLeagueRegular' sx={{ mb: 1.5 }}>⚽</Typography>
          <Typography variant='body1' align='center' fontFamily='PremierLeagueRegular' sx={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>
            Works with leagues of up to 50 managers.<br />
            If your league is larger, the data will include only the current top 50 teams in the standings.
          </Typography>
        </Box>
      </Grid>

      {/* Right panel */}
      <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square>
        <Box sx={{ my: { xs: 4, sm: 8 }, mx: { xs: 2, sm: 4 }, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Avatar sx={{ m: 1, bgcolor: colors.MOONSTONE, color: colors.WHITE }}>
            {icons.LOCK}
          </Avatar>
          <Typography
            fontFamily='PremierLeagueBold' component='h1' variant={isMobile ? 'h6' : 'h5'}
            sx={{ color: colors.MOONSTONE, textAlign: 'center', mb: 3, fontSize: isMobile ? '1rem' : '1.5rem' }}
          >
            Sign in
          </Typography>

          {/* Mode toggle */}
          <ToggleButtonGroup value={mode} exclusive onChange={handleModeChange} size='small' sx={{ mb: 3, width: '100%' }}>
            {(['id', 'name'] as Mode[]).map(m => (
              <ToggleButton
                key={m}
                value={m}
                sx={{
                  flex: 1,
                  fontFamily: 'PremierLeagueBold',
                  fontSize: '0.8rem',
                  '&.Mui-selected': { bgcolor: colors.MOONSTONE, color: '#fff', '&:hover': { bgcolor: colors.MOONSTONE } },
                }}
              >
                {m === 'id' ? 'Team ID' : 'Team Name'}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          {/* Input + results — same layout for both modes */}
          <Box sx={{ width: '100%', position: 'relative' }}>
            <TextField
              key={mode}
              fullWidth
              autoFocus
              label={mode === 'id' ? 'Enter your Team ID' : 'Enter your team or manager name'}
              value={query}
              onChange={e => setQuery(e.target.value)}
              inputProps={mode === 'id' ? { inputMode: 'numeric', pattern: '[0-9]*' } : {}}
              InputProps={{ endAdornment: searching ? <CircularProgress size={18} /> : null }}
            />

            {results.length > 0 && (
              <Paper variant='outlined' sx={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 10, maxHeight: 260, overflowY: 'auto', mt: 0.5 }}>
                <List dense disablePadding>
                  {results.map((r, i) => (
                    <React.Fragment key={r.entry}>
                      {i > 0 && <Divider />}
                      <ListItemButton onClick={() => { void loginWith(r) }} disabled={loggingIn}>
                        <ListItemText
                          primary={<Typography fontFamily='PremierLeagueBold' fontSize='0.875rem'>{r.entry_name}</Typography>}
                          secondary={<Typography fontFamily='PremierLeagueRegular' fontSize='0.75rem' color='text.secondary'>{r.player_name} · ID {r.entry}</Typography>}
                        />
                        {loggingIn && <CircularProgress size={14} sx={{ ml: 1 }} />}
                      </ListItemButton>
                    </React.Fragment>
                  ))}
                </List>
              </Paper>
            )}
          </Box>

          {error && (
            <Typography fontFamily='PremierLeagueRegular' fontSize='0.8rem' color='error' sx={{ mt: 1, alignSelf: 'flex-start' }}>
              {error}
            </Typography>
          )}

          <Divider sx={{ width: '100%', my: 2 }} />

          {mode === 'id' && (
            <Typography fontFamily='PremierLeagueRegular' fontSize='0.8rem' color='text.secondary' align='center'>
              Can't find your Team ID?{' '}
              <Link href='https://fpl.team/find-fpl-team-id/' target='_blank' rel='noopener noreferrer' color={colors.MOONSTONE}>
                Find it here
              </Link>
            </Typography>
          )}

          {mode === 'name' && (
            <Typography fontFamily='PremierLeagueRegular' fontSize='0.75rem' color='text.secondary' align='center'>
              Team Name search is available on the following regions: <b>Israel</b>.
              <br />
              For other regions, please sign in with your Team ID.
            </Typography>
          )}
        </Box>
      </Grid>
    </Grid>
  )
}

export default SignInSide
