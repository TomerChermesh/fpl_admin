import React, { ReactElement } from 'react'
import { Box } from '@mui/material'

interface layoutProps {
  children: ReactElement<any, any>
}

const Layout: React.FC<layoutProps> = ({ children }) => {
  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100vh',
        overflowX: 'hidden',
        pb: { xs: 8, sm: 10 }, // Space for fixed footer
        '& .main-layout': {
          width: '100%',
          minHeight: '100vh'
        }
      }}
    >
      <div className='main-layout'>
        {children}
      </div>
    </Box>
  )
}

export default Layout
