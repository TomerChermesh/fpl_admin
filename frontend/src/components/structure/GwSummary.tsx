import React from 'react'
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Button,
  IconButton,
  Tooltip,
  useTheme,
} from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'
import type { Captain } from 'types/fpl/elements'
import type { GwSummary as GwSummaryData, LeagueTemplate, TemplatinessStats } from 'api/league'
import BenchWarmers from 'components/structure/BenchWarmers'
import SummaryCaptainsTable from 'components/structure/SummaryCaptainsTable'
import LeagueTemplateCard from 'components/structure/LeagueTemplateCard'
import SectionCard from 'components/structure/SectionCard'
import GwScoresCard from 'components/structure/GwScoresCard'
import TransferVerdicts from 'components/structure/TransferVerdicts'
import { colors } from 'constants/colors'
import { columnSx, mainGridSx } from 'constants/layout'
import { createSummaryImage, saveImage, type ExportImage } from 'utils/exportImage'

// Below lg the two columns dissolve into the single-column grid so `order` can interleave their cards.
const stackedColumnSx = { ...columnSx, display: { xs: 'contents', lg: 'flex' } }
const mobileOrder = (order: number) => ({ order: { xs: order, lg: 0 } })

interface Props {
  leagueName: string
  gameweek: string
  captains: Captain[]
  totalTeams: number
  summary: GwSummaryData
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
}

const GwSummaryView: React.FC<Props> = ({
  leagueName,
  gameweek,
  captains,
  totalTeams,
  summary,
  leagueTemplate,
  templatiness,
}) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const [exporting, setExporting] = React.useState(false)
  const [preparedImage, setPreparedImage] = React.useState<ExportImage | null>(null)
  const isMobileDevice = /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent)

  const handleExport = async () => {
    setExporting(true)
    try {
      const image = await createSummaryImage({
        leagueName,
        gameweek,
        captains,
        totalTeams,
        summary,
        isDarkMode: isDark,
        leagueTemplate,
        templatiness,
      })
      if (isMobileDevice) setPreparedImage(image)
      else await saveImage(image)
    } catch (error) {
      console.error('Summary export failed:', error)
    } finally {
      setExporting(false)
    }
  }

  return (
    <Box sx={mainGridSx}>
      <Box sx={stackedColumnSx}>
        <SectionCard
          sx={mobileOrder(1)}
          title="Captains"
          action={
            <Tooltip title="Download as Image">
              <IconButton
                onClick={handleExport}
                disabled={exporting}
                size="small"
                sx={{ color: isDark ? colors.WHITE : colors.ALMOST_BLACK }}
              >
                <DownloadIcon />
              </IconButton>
            </Tooltip>
          }
        >
          <SummaryCaptainsTable captains={captains} totalTeams={totalTeams} />
        </SectionCard>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'repeat(2, minmax(0, 1fr))' },
            gap: 3,
            ...mobileOrder(3),
          }}
        >
          <BenchWarmers gaffer={summary.bench_gaffer} sheep={summary.bench_sheep} />
          {summary.transfer_hero !== undefined ? (
            <TransferVerdicts hero={summary.transfer_hero ?? null} flop={summary.transfer_flop ?? null} />
          ) : null}
        </Box>
      </Box>

      <Box sx={stackedColumnSx}>
        <Box sx={mobileOrder(2)}>
          <GwScoresCard gameweek={gameweek} summary={summary} />
        </Box>

        <Box sx={mobileOrder(4)}>
          <LeagueTemplateCard
            template={leagueTemplate ?? null}
            templatiness={templatiness ?? null}
            totalTeams={totalTeams}
            compact
            showGwPoints
            templateGwPoints={summary.template_gw_points}
            leagueAvgPoints={summary.avg}
          />
        </Box>
      </Box>

      <Dialog open={Boolean(preparedImage)} onClose={() => !exporting && setPreparedImage(null)}>
        <DialogTitle>Image ready</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Tap Save image, then choose “Save Image” in your phone’s share menu.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreparedImage(null)} disabled={exporting}>Cancel</Button>
          <Button
            variant="contained"
            disabled={exporting || !preparedImage}
            onClick={async () => {
              if (!preparedImage) return
              setExporting(true)
              try {
                await saveImage(preparedImage, true)
                setPreparedImage(null)
              } finally {
                setExporting(false)
              }
            }}
          >
            Save image
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default GwSummaryView
