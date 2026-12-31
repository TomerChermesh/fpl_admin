import * as React from 'react'
import { Box, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'

interface Props {
  title: React.ReactNode
  action?: React.ReactNode
  subtitle?: React.ReactNode
  children: React.ReactNode
  sx?: SxProps<Theme>
}

/**
 * A report section in the broadcast style: no card behind it, the content sits straight on the
 * teal pitch background under a white heading.
 */
const SectionCard: React.FC<Props> = ({ title, action, subtitle, children, sx }) => (
  <Box
    component="section"
    sx={[{ width: '100%', minWidth: 0, boxSizing: 'border-box', color: '#fff' }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="h6"
          component="h2"
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: { xs: '1.05rem', sm: '1.2rem' },
            lineHeight: 1.2,
            color: '#fff',
            textShadow: '0 2px 10px rgba(0,40,46,0.35)',
          }}
        >
          {title}
        </Typography>
        {subtitle ? (
          <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', mt: 0.25 }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action ? <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{action}</Box> : null}
    </Box>
    {children}
  </Box>
)

export default SectionCard
