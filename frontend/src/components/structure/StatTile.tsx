import * as React from 'react'
import { Box, type BoxProps } from '@mui/material'
import type { SystemStyleObject } from '@mui/system'
import type { Theme } from '@mui/material/styles'
import { radius } from 'constants/theme'

/** Inner tile inside a SectionCard: tinted, flat, never a card-in-a-card. */
export const statTileSx = (theme: Theme): SystemStyleObject<Theme> => ({
  borderRadius: `${radius.tile}px`,
  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,34,41,0.03)',
  boxShadow: 'none',
})

const StatTile = React.forwardRef<HTMLDivElement, BoxProps>(({ sx, ...props }, ref) => (
  <Box ref={ref} sx={[statTileSx, ...(Array.isArray(sx) ? sx : [sx])]} {...props} />
))

StatTile.displayName = 'StatTile'

export default StatTile
