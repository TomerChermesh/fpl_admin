import * as React from 'react'
import { Box, type BoxProps } from '@mui/material'
import type { SystemStyleObject } from '@mui/system'
import { alpha, useTheme, type Theme } from '@mui/material/styles'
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

export const accentTint = (accent: string, isDark: boolean) => alpha(accent, isDark ? 0.3 : 0.24)

export const accentGradient = (tint: string, isDark: boolean) =>
  isDark
    ? `linear-gradient(135deg, ${tint} 0%, rgba(0,34,41,0.94) 100%)`
    : `linear-gradient(135deg, ${tint} 0%, rgba(255,255,255,0.96) 100%)`

type AccentTileProps = BoxProps & {
  accent: string
  /** Gradient start colour; defaults to a tint of `accent`. */
  tint?: string
}

/** StatTile with an accent gradient, corner bubble and bottom bar. */
export const AccentTile = React.forwardRef<HTMLDivElement, AccentTileProps>(
  ({ accent, tint, sx, children, ...props }, ref) => {
    const isDark = useTheme().palette.mode === 'dark'
    return (
      <StatTile
        ref={ref}
        sx={[
          {
            position: 'relative',
            overflow: 'hidden',
            minWidth: 0,
            background: accentGradient(tint ?? accentTint(accent, isDark), isDark),
            border: '1px solid',
            borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,34,41,0.08)',
            '& > :not([data-decor])': { position: 'relative', zIndex: 1 },
          },
          ...(Array.isArray(sx) ? sx : [sx]),
        ]}
        {...props}
      >
        <Box
          data-decor
          sx={{
            position: 'absolute',
            top: -20,
            right: -20,
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: accent,
            opacity: isDark ? 0.12 : 0.16,
            pointerEvents: 'none',
          }}
        />
        <Box
          data-decor
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            height: 3,
            width: '100%',
            background: `linear-gradient(90deg, ${accent} 0%, transparent 65%)`,
            opacity: 0.7,
            pointerEvents: 'none',
          }}
        />
        {children}
      </StatTile>
    )
  },
)

AccentTile.displayName = 'AccentTile'

export default StatTile
