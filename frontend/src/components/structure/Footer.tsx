import React from 'react'
import { Box, Typography, Link, useTheme } from '@mui/material'
import { colors } from 'constants/colors'
import type { Theme } from '@mui/material/styles'

const Footer: React.FC = () => {
  const theme: Theme = useTheme()
  const isDark: boolean = theme.palette.mode === 'dark'
  const backgroundColor: string = isDark ? colors.ALMOST_BLACK : colors.RICH_BLACK

  return (
    <Box
      component='footer'
      sx={{
        mt: 4,
        py: 2,
        textAlign: 'center',
        backgroundColor,
        color: '#ffffff',
        borderTop: `1px solid rgba(255,255,255,0.08)`
      }}
    >
      <Typography fontFamily='PremierLeagueRegular'>
        <b>© 2025 by Tomer Chermesh.</b> All data from the official FPL API (
        <Link
          href='https://medium.com/@frenzelts/fantasy-premier-league-api-endpoints-a-detailed-guide-acbd5598eb19'
          target='_blank'
          rel='noopener'
          underline='always'
          color='inherit'
          sx={{ fontFamily: 'PremierLeagueBold' }}
        >
          a pretty good guide
        </Link>
        )
      </Typography>
    </Box>
  )
}

export default Footer
