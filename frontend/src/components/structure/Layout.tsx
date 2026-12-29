import React, { ReactElement } from 'react'
import { Box, useMediaQuery, useTheme } from '@mui/material'
import { useLocation } from 'react-router-dom'

interface layoutProps {
  children: ReactElement<any, any>
}

const Layout: React.FC<layoutProps> = ({ children }) => {
  const theme = useTheme()
  const { pathname } = useLocation()
  // Matches Footer: no fixed footer inside the app on phones
  const noFooter = useMediaQuery(theme.breakpoints.down('md')) && pathname === '/home'
  return (
    <Box
      sx={{
        flex: 1,
        minHeight: 0,
        overflowY: 'auto',
        overflowX: 'hidden',
        pb: noFooter ? 0 : { xs: 12, sm: 6 }, // space above fixed footer
      }}
    >
      {children}
    </Box>
  )
}

export default Layout
