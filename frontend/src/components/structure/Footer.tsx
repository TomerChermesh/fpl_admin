import React from 'react'
import { Box, Link, Typography, useTheme } from '@mui/material'
import { colors } from 'constants/colors'
import type { Theme } from '@mui/material/styles'

const Footer: React.FC = () => {
  const theme: Theme = useTheme()
  const bgColor: string = theme.palette.mode === 'dark' ? colors.ALMOST_BLACK : colors.RICH_BLACK

  return (
    <Box
      component='footer'
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        py: 2,
        textAlign: 'center',
        backgroundColor: bgColor,
        color: colors.WHITE
      }}
    >
      <Typography variant='body2' fontFamily='PremierLeagueRegular'>
          <b>© 2025 by Tomer Chermesh</b> // All data from the official FPL API (
        <Link
          href='https://medium.com/@frenzelts/fantasy-premier-league-api-endpoints-a-detailed-guide-acbd5598eb19'
          target='_blank'
          rel='noopener noreferrer'
          underline='always'
          color='inherit'
        >
          a pretty good guide
        </Link>
        )
      </Typography>
    </Box>
  )
}

export default Footer
