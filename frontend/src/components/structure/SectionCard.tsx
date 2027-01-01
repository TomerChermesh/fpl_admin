import * as React from 'react'
import { Box, Typography } from '@mui/material'
import type { SxProps, Theme } from '@mui/material/styles'
import { GLASS_STRONG, MINT } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { slideInSx } from 'components/broadcast/motion'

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
const SectionCard: React.FC<Props> = ({ title, action, subtitle, children, sx }) => {
  const still = useBroadcastStatic()
  return (
  <Box
    component="section"
    sx={[{ width: '100%', minWidth: 0, boxSizing: 'border-box', color: '#fff' }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.75 }}>
      <Box sx={{ minWidth: 0 }}>
        {/* The section name as a TV caption tag: same glass as the strips, a mint edge */}
        <Typography
          variant="h6"
          component="h2"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            fontFamily: 'PremierLeagueHeavy',
            fontSize: { xs: '0.82rem', sm: '0.9rem' },
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            lineHeight: 1.2,
            color: '#fff',
            backgroundColor: GLASS_STRONG,
            borderLeft: `4px solid ${MINT}`,
            borderRadius: '4px 10px 10px 4px',
            px: 1.25,
            py: 0.6,
            // The image renderer draws a blurred shadow as a hard block, so the export goes without
            boxShadow: still ? 'none' : '0 6px 16px rgba(0,40,46,0.25)',
            ...slideInSx(0, still),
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
}

export default SectionCard
