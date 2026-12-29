import * as React from 'react'
import { Box } from '@mui/material'
import pitchImg from 'assets/images/pitch.png'

interface Props {
  children: React.ReactNode
  overlay?: React.ReactNode
  borderRadius?: number | string
  /** Lets the pitch grow taller than square (phone Template tab fills the screen). */
  minHeight?: string
}

/**
 * Pitch surface — square at minimum, GK row at the top. The outer box must not clip
 * (overflow: visible), otherwise aspect-ratio stops growing with the content in narrow columns.
 */
const TemplatePitchSurface: React.FC<Props> = ({ children, overlay, borderRadius = 8, minHeight }) => (
  <Box
    sx={{
      position: 'relative',
      width: '100%',
      aspectRatio: '1 / 1',
      ...(minHeight ? { minHeight } : {}),
      borderRadius,
      display: 'flex',
      flexDirection: 'column',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        borderRadius,
        overflow: 'hidden',
      }}
    >
      <Box
        component="img"
        src={pitchImg}
        alt=""
        sx={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block' }}
      />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(0,0,0,0.22) 100%)',
        }}
      />
    </Box>
    {overlay}
    <Box sx={{ position: 'relative', zIndex: 2, flex: '1 0 auto', display: 'flex', flexDirection: 'column' }}>
      {children}
    </Box>
  </Box>
)

export default TemplatePitchSurface
