import { styled, Toolbar, Typography } from '@mui/material'
import MuiAppBar, { AppBarProps as MuiAppBarProps } from '@mui/material/AppBar'
import { Logo } from 'components/structure/Logo'
import ThemeSwitch from 'components/structure/ThemeSwitch'
import { colors } from 'constants/colors'
import { DARK_THEME, LIGHT_THEME } from 'constants/theme'
import React, { useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import type { TeamData } from 'types/fpl/teams'
import type { RootState } from 'types/store'

interface AppBarProps extends MuiAppBarProps {
    open?: boolean
}

const AppBar = styled(MuiAppBar, {
    shouldForwardProp: (prop) => prop !== 'open'
})<AppBarProps>(({theme}) => ({
    transition: theme.transitions.create(['margin', 'width'], {
        easing: theme.transitions.easing.sharp,
        duration: theme.transitions.duration.leavingScreen
    })
}))

interface mainAppBarProps {
    setTheme: React.Dispatch<any>
}

const MainAppBar: React.FC<mainAppBarProps> = ({setTheme}) => {
    const userTeamData: TeamData | null = useSelector((state: RootState) => state.user.teamData)
    const [themeChecked, setThemeChecked] = useState<boolean>(false)
    const [appBarBGColor, setAppBarBGColor] = useState<string>(colors.RICH_BLACK)

    useEffect(() => {
        if (themeChecked) {
            setTheme(DARK_THEME)
            setAppBarBGColor(colors.ALMOST_BLACK)
        } else {
            setTheme(LIGHT_THEME)
            setAppBarBGColor(colors.RICH_BLACK)
        }
    }, [themeChecked])

    const helloUsername: string = useMemo(() => {
        if (userTeamData?.player_first_name && userTeamData?.player_last_name) {
            return `Hello ${userTeamData.player_first_name} ${userTeamData.player_last_name}!`
        }
        return ''
    }, [userTeamData])


    return (
        <div>
            <AppBar position='static' style={{backgroundColor: appBarBGColor}}>
                <Toolbar sx={{justifyContent: 'space-between'}}>
                    <div style={{display: 'flex', alignItems: 'center'}}>
                        <Logo/>
                        <Typography fontFamily='PremierLeagueBold' style={{color: colors.WHITE}}>
                            FPL Mini-League Insights
                        </Typography>
                    </div>
                    <div style={{display: 'flex', alignItems: 'center'}}>
                        <Typography fontFamily='PremierLeagueBold' style={{color: colors.WHITE}}>
                            {helloUsername}
                        </Typography>
                        <ThemeSwitch sx={{m: 1}} checked={themeChecked}
                                     onChange={() => setThemeChecked(!themeChecked)}/>
                    </div>
                </Toolbar>
            </AppBar>
        </div>

    )
}

export default MainAppBar
