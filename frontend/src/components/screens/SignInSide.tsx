import { Avatar, Box, Button, Grid, Link, Paper, TextField, Typography, useMediaQuery, useTheme } from '@mui/material'
import { getTeamData } from 'api/team'
import { colors } from 'constants/colors'
import { icons } from 'constants/mui'
import React, { type Dispatch, useState } from 'react'
import { useDispatch } from 'react-redux'
import { NavigateFunction, useNavigate } from 'react-router-dom'
import { generalRoutes } from 'Routing'
import { setTeamData } from 'store/slices/userSlice'
import type { TeamData } from 'types/fpl/teams'
import { redirect } from 'utils/general'

const SignInSide: React.FC = () => {
  const dispatch: Dispatch<any> = useDispatch()
  const navigate: NavigateFunction = useNavigate()
  const [errorLabel, setErrorLabel] = useState<string>(() => '')

  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault()
    const data: FormData = new FormData(e.currentTarget)
    const teamID: string = data.get('teamID') as string

    try {
      const teamData: TeamData = await getTeamData(parseInt(teamID, 10))
      dispatch(setTeamData(teamData))
      redirect(navigate, generalRoutes.HOME)
    } catch (error) {
      setErrorLabel('Invalid Team ID')
    }
  }

  return (
    <Grid container component='main' sx={{ height: { xs: 'auto', sm: '93vh' }, minHeight: { xs: '100vh', sm: '93vh' } }}>
      <Grid
        item
        xs={12}
        sm={4}
        md={7}
        sx={{ 
          display: 'flex', 
          alignItems: 'flex-start', 
          justifyContent: 'center', 
          p: { xs: 2, sm: 4, md: 6 },
          pt: { xs: 4, sm: 6 }
        }}
      >
        <Box
          sx={{
            maxWidth: 480,
            width: '100%',
            borderRadius: 3,
            p: { xs: 3, sm: 4 },
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? colors.ALMOST_BLACK
                : colors.WHITE,
            boxShadow: 6
          }}
        >
          <Typography
            variant={isMobile ? 'h6' : 'h4'}
            fontFamily='PremierLeagueHeavy'
            sx={{ mb: 2, textAlign: { xs: 'center', sm: 'left' } }}
          >
            FPL Mini-League Insights
          </Typography>

          <Typography variant='body1' align='center' fontFamily='PremierLeagueRegular' sx={{ mb: 1.5 }}>⚽</Typography>
          <Typography
            variant='body1'
            align='center'
            fontFamily='PremierLeagueRegular'
            sx={{ mb: 1.5, fontSize: isMobile ? '0.9rem' : '1rem' }}
          >
            Get your FPL mini-league’s Gameweek insights easily.
          </Typography>
          <Typography variant='body1' align='center' fontFamily='PremierLeagueRegular' sx={{ mb: 1.5 }}>⚽</Typography>
          <Typography
            variant='body1'
            align='center'
            fontFamily='PremierLeagueRegular'
            sx={{ fontSize: isMobile ? '0.9rem' : '1rem' }}
          >
            Works with leagues of up to 50 managers.<br/>
            If your league is larger, the data will include only the current top 50 teams in the standings.
          </Typography>
        </Box>
      </Grid>
      <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square>
        <Box sx={{ 
          my: { xs: 4, sm: 8 }, 
          mx: { xs: 2, sm: 4 }, 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center' 
        }}>
          <Avatar sx={{ m: 1, bgcolor: colors.MOONSTONE, color: colors.WHITE}}>
            {icons.LOCK}
          </Avatar>
          <Typography
            fontFamily='PremierLeagueBold'
            component='h1'
            variant={isMobile ? 'h6' : 'h5'}
            sx={{ color: colors.MOONSTONE, textAlign: 'center', fontSize: isMobile ? '1rem' : '1.5rem'}}
          >
            Please insert your FPL team ID to login
          </Typography>
          <Box
            component='form'
            onSubmit={(e: React.FormEvent<HTMLFormElement>): void => { void handleSubmit(e) }}
            sx={{ mt: 1 }}
          >
            <TextField margin='normal' required fullWidth label='Team ID' name='teamID' autoFocus/>
            <Typography fontFamily='PremierLeagueRegular' component='p' color={'red'}>{errorLabel}</Typography>
            <Button
              title='Login'
              type='submit'
              variant='contained'
              onClick={() => handleSubmit}
              fullWidth={true}
              style={{ backgroundColor: colors.MOONSTONE, color: colors.WHITE, fontFamily: 'PremierLeagueBold'}}
            >
              {'Let\'s Go!'}
            </Button>
            <Typography fontFamily='PremierLeagueRegular' marginTop={1} color={colors.MOONSTONE}>
              <Link
                href='https://fpl.team/find-fpl-team-id/'
                target='_blank'
                rel='noopener noreferrer'
                underline='always'
                color='inherit'
              >
                Can't find your team ID? Click here
              </Link>
            </Typography>
          </Box>
        </Box>
      </Grid>
    </Grid>
  )
}

export default SignInSide
