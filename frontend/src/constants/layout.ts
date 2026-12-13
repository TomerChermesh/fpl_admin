import type { Theme } from '@mui/material/styles'
import type { SystemStyleObject } from '@mui/system'

export const PAGE_MAX_WIDTH = 1400

/** Results area: primary column + side column from `lg`, single column below. */
export const mainGridSx: SystemStyleObject<Theme> = {
  display: 'grid',
  gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 2fr) minmax(320px, 1fr)' },
  gap: 3,
  alignItems: 'start',
}

export const columnSx: SystemStyleObject<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
  minWidth: 0,
}
