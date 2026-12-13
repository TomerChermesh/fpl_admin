import * as React from 'react'
import { Box, Paper, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'

interface Props {
  title: React.ReactNode
  action?: React.ReactNode
  subtitle?: React.ReactNode
  children: React.ReactNode
  sx?: SxProps<Theme>
}

const SectionCard: React.FC<Props> = ({ title, action, subtitle, children, sx }) => (
  <Paper
    sx={[
      { p: { xs: 2, sm: 2.5 }, width: '100%', minWidth: 0, boxSizing: 'border-box' },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="h6"
          component="h2"
          sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1rem', sm: '1.25rem' }, lineHeight: 1.2 }}
        >
          {title}
        </Typography>
        {subtitle ? (
          <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.75rem', color: 'text.secondary', mt: 0.25 }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action ? <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{action}</Box> : null}
    </Box>
    {children}
  </Paper>
)

export default SectionCard
