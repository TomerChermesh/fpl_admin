import * as React from 'react'
import { Box, ButtonBase, Paper, Typography, useTheme } from '@mui/material'
import { TbAdjustmentsHorizontal } from 'react-icons/tb'
import ShareReportButton from './ShareReportButton'
import type { ExportImage } from 'utils/exportImage'
import { colors } from 'constants/colors'

interface Props {
  leagueName?: string
  gameweek: string
  typeLabel: string
  onEdit: () => void
  createReportImage: (() => Promise<ExportImage>) | null
  loading?: boolean
}

/** Phone only: the report's settings in one line. Tapping it opens the settings sheet. */
const MobileReportBar: React.FC<Props> = ({ leagueName, gameweek, typeLabel, onEdit, createReportImage, loading }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  return (
    <Paper sx={{ display: 'flex', alignItems: 'center', pl: 0.5, pr: 1, py: 0.5 }}>
      <ButtonBase
        onClick={onEdit}
        aria-label='Change report settings'
        sx={{ flex: 1, minWidth: 0, justifyContent: 'flex-start', gap: 1, pl: 1, pr: 0.75, py: 0.75, borderRadius: 1, textAlign: 'left' }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueBold',
              fontSize: '0.9rem',
              lineHeight: 1.25,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap'
            }}>
            {leagueName ?? 'No league'}
          </Typography>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueRegular',
              fontSize: '0.75rem',
              color: 'text.secondary',
              mt: 0.25
            }}>
            Gameweek {gameweek} · {typeLabel}
          </Typography>
        </Box>
        <Box component='span' sx={{ display: 'flex', color: isDark ? colors.MOONSTONE : colors.RICH_BLACK, fontSize: 22 }}>
          <TbAdjustmentsHorizontal aria-hidden />
        </Box>
      </ButtonBase>
      <ShareReportButton variant='icon' createImage={createReportImage} disabled={loading} />
    </Paper>
  )
}

export default MobileReportBar
