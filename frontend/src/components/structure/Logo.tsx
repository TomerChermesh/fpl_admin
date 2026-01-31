import FPL_CHERMESH_LOGO_WHITE from 'assets/images/fpl-chermesh-logo-white.png'
import React from 'react'
import { NavigateFunction, useNavigate } from 'react-router-dom'
import { generalRoutes } from 'Routing'
import { redirect } from 'utils/general'
import { useTheme, useMediaQuery, Box } from '@mui/material'

export const Logo: React.FC = () => {
  const navigate: NavigateFunction = useNavigate()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

  const onLogoClick = (path: string): void => {
    redirect(navigate, path)
  }

  return (
    <Box
      sx={{
        marginRight: { xs: '8px', sm: '15px' },
        display: 'flex',
        alignItems: 'center',
        cursor: 'pointer',
        height: { xs: '32px', sm: '40px' },
        '& img': {
          height: '100%',
          width: 'auto',
          maxWidth: 'none'
        }
      }}
      onClick={() => onLogoClick(generalRoutes.ROOT)}
    >
      <img
        src={FPL_CHERMESH_LOGO_WHITE}
        alt='MAIN ICON'
      />
    </Box>
  )
}
