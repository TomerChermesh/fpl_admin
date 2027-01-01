import { broadcastVars } from 'components/broadcast/tokens'
import { alpha, createTheme, lighten, Theme, ThemeOptions } from '@mui/material/styles'
import type { PaletteMode } from '@mui/material'
import { colors } from 'constants/colors'

/**
 * Pixel radii. Kept out of `shape.borderRadius` because numeric `sx` radii across the
 * app are multiplied by it; pass these as strings (`${radius.tile}px`) in sx.
 */
export const radius = {
  card: 14,
  tile: 10,
  pill: 999,
} as const

/**
 * Small label beside or above a value (tile captions, chart markers, field labels).
 * Sentence case at a readable size, no tracking: spread uppercase made these hard to read.
 */
export const smallLabelSx = {
  fontFamily: 'PremierLeagueBold',
  fontSize: '0.72rem',
  lineHeight: 1.2,
  letterSpacing: 0,
  textTransform: 'none',
} as const

/**
 * Accent colour for small text on a card. The character accents are mid-dark, so on dark
 * cards they're lightened to stay readable.
 */
export const readableAccent = (accent: string, isDark: boolean): string =>
  isDark ? lighten(accent, 0.45) : accent

export const cardShadow = {
  light: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.06)',
  dark: 'none',
} as const

/** Raised state for clickable surfaces only; static cards keep `cardShadow`. */
export const hoverShadow = '0 2px 4px rgba(0,0,0,0.06), 0 12px 28px rgba(0,0,0,0.12)'

export const cardBorder = {
  light: 'rgba(0,0,0,0.08)',
  dark: 'rgba(255,255,255,0.08)',
} as const

/**
 * Mowed-pitch page background: a soft diagonal gradient with faint vertical stripes,
 * matching the README banner (docs/banner.svg). Stripes are 40px wide on an 80px repeat.
 */
const pitchBackground = (from: string, to: string, stripe: string): string =>
  [
    `repeating-linear-gradient(90deg, ${stripe} 0 40px, transparent 40px 80px)`,
    `linear-gradient(135deg, ${from}, ${to})`,
  ].join(', ')

export const pageBackground = {
  light: pitchBackground('#3bbac0', '#2a9ea4', 'rgba(255,255,255,0.045)'),
  dark: pitchBackground(colors.RICH_BLACK, colors.ALMOST_BLACK, 'rgba(255,255,255,0.025)'),
} as const

const buildTheme = (mode: PaletteMode, backgroundDefault: string): Theme => {
  const isDark = mode === 'dark'
  const base = createTheme({
    palette: {
      mode,
      background: { default: backgroundDefault },
    },
  })
  const border = isDark ? cardBorder.dark : cardBorder.light
  const focusRing = `0 0 0 3px ${alpha(base.palette.primary.main, isDark ? 0.35 : 0.2)}`

  const overrides: ThemeOptions = {
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            backgroundColor: backgroundDefault,
            backgroundImage: isDark ? pageBackground.dark : pageBackground.light,
            ...broadcastVars(isDark),
          },
        },
      },
      MuiPaper: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: ({ ownerState }) => ({
            backgroundImage: 'none',
            ...(ownerState.variant !== 'outlined' && ownerState.elevation === 0
              ? {
                  borderRadius: radius.card,
                  border: `1px solid ${border}`,
                  boxShadow: isDark ? cardShadow.dark : cardShadow.light,
                }
              : {}),
          }),
          outlined: { borderColor: border, borderRadius: radius.tile },
        },
      },
      MuiAppBar: {
        styleOverrides: { root: { borderRadius: 0, border: 0, boxShadow: 'none' } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: radius.tile },
          contained: {
            transition: base.transitions.create(['transform', 'box-shadow', 'background-color'], {
              duration: base.transitions.duration.short,
            }),
            '&:hover:not(.Mui-disabled)': {
              transform: 'translateY(-1px)',
              boxShadow: isDark ? '0 6px 16px rgba(0,0,0,0.45)' : hoverShadow,
            },
            '&:active:not(.Mui-disabled)': { transform: 'none' },
          },
          sizeLarge: { minHeight: 44 },
        },
      },
      MuiIconButton: {
        styleOverrides: { root: { borderRadius: radius.tile } },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: radius.tile,
            transition: base.transitions.create(['box-shadow', 'border-color']),
            '& .MuiOutlinedInput-notchedOutline': { borderColor: border },
            '&:hover:not(.Mui-disabled):not(.Mui-error) .MuiOutlinedInput-notchedOutline': {
              borderColor: alpha(base.palette.text.primary, 0.3),
            },
            '&.Mui-focused': { boxShadow: focusRing },
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderWidth: 1,
              borderColor: base.palette.primary.main,
            },
          },
        },
      },
      MuiAutocomplete: {
        styleOverrides: {
          paper: { borderRadius: radius.tile, marginTop: 4 },
          tag: { borderRadius: radius.pill },
        },
      },
      MuiSelect: {
        defaultProps: {
          MenuProps: { slotProps: { paper: { sx: { borderRadius: `${radius.tile}px`, mt: 0.5 } } } },
        },
      },
      MuiMenu: {
        styleOverrides: { paper: { borderRadius: radius.tile } },
      },
      MuiPopover: {
        styleOverrides: { paper: { borderRadius: radius.tile } },
      },
      MuiToggleButtonGroup: {
        styleOverrides: {
          root: {
            padding: 4,
            gap: 4,
            borderRadius: radius.tile,
            backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)',
          },
          grouped: {
            border: 0,
            borderRadius: `${radius.tile - 3}px !important`,
            margin: 0,
          },
        },
      },
      MuiToggleButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            border: 0,
            transition: base.transitions.create(['background-color', 'box-shadow']),
            '&.Mui-disabled': { border: 0 },
            '&.Mui-selected, &.Mui-selected:hover': {
              backgroundColor: isDark ? 'rgba(255,255,255,0.14)' : base.palette.background.paper,
              boxShadow: isDark ? 'none' : '0 1px 2px rgba(0,0,0,0.08), 0 1px 6px rgba(0,0,0,0.06)',
            },
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: `1px solid ${border}` },
          head: {
            fontFamily: 'PremierLeagueBold',
            fontSize: '0.8rem',
            color: base.palette.text.secondary,
          },
        },
      },
      MuiTableBody: {
        styleOverrides: {
          root: { '& .MuiTableRow-root:last-of-type > .MuiTableCell-root': { borderBottom: 0 } },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          hover: {
            '&.MuiTableRow-hover:hover': {
              backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.025)',
            },
          },
        },
      },
      MuiTooltip: {
        styleOverrides: { tooltip: { borderRadius: radius.tile } },
      },
      MuiDialog: {
        styleOverrides: { paper: { borderRadius: 16 } },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: radius.pill } },
      },
    },
  }

  return createTheme(base, overrides)
}

export const DARK_THEME: Theme = buildTheme('dark', colors.RICH_BLACK)

export const LIGHT_THEME: Theme = buildTheme('light', colors.MOONSTONE)
