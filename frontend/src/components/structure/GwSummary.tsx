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
  Paper,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import DownloadIcon from '@mui/icons-material/Download'
import type { Captain } from 'types/fpl/elements'
import type { GwSummary as GwSummaryData, LeagueTemplate, TemplatinessStats } from 'api/league'
import GwPodium from 'components/structure/GwPodium'
import BenchWarmers from 'components/structure/BenchWarmers'
import SummaryCaptainsTable from 'components/structure/SummaryCaptainsTable'
import LeagueTemplateCard from 'components/structure/LeagueTemplateCard'
import { formatDecimal } from 'utils/numbers'
import { colors } from 'constants/colors'
import { createSummaryImage, saveImage, type ExportImage } from 'utils/exportImage'

interface Props {
  leagueName: string
  gameweek: string
  captains: Captain[]
  totalTeams: number
  summary: GwSummaryData
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
}

const tiles = (summary: GwSummaryData) => [
  { label: 'Best Score', value: String(summary.best) },
  { label: 'Worst Score', value: String(summary.worst) },
  { label: 'Median', value: formatDecimal(summary.median) },
  { label: 'Avg', value: formatDecimal(summary.avg) },
]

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
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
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
    <Box sx={{ display: 'flex', gap: 2, flexDirection: isMobile ? 'column' : 'row', alignItems: 'flex-start', width: '100%' }}>
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2, width: isMobile ? '100%' : 'auto' }}>
        <Paper sx={{ pt: { xs: 1.5, sm: 2 }, px: { xs: 1.5, sm: 2 }, pb: 1, minWidth: 0, width: '100%' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1rem', sm: '1.25rem' } }}>
              Captains
            </Typography>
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
          </Box>
          <SummaryCaptainsTable captains={captains} totalTeams={totalTeams} />
        </Paper>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, width: '100%' }}>
          <Paper sx={{ p: { xs: 1.5, sm: 2 }, minWidth: 0 }}>
            <GwPodium leaders={summary.leaders} />
          </Paper>
          <Paper sx={{ p: { xs: 1.5, sm: 2 }, minWidth: 0 }}>
            <BenchWarmers gaffer={summary.bench_gaffer} sheep={summary.bench_sheep} />
          </Paper>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          width: isMobile ? '100%' : { sm: 340, md: 380, lg: 420 },
          flexShrink: 0,
          minWidth: 0,
        }}
      >
        <Paper sx={{ p: { xs: 1.5, sm: 2 }, width: '100%' }}>
          <Typography variant="h6" sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1rem', sm: '1.25rem' }, mb: 1.5 }}>
            GW {gameweek} Scores
          </Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            {tiles(summary).map((tile) => (
              <Box
                key={tile.label}
                sx={{
                  px: 1.25,
                  py: 0.75,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.08)',
                  backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
                }}
              >
                <Typography
                  sx={{
                    fontFamily: 'PremierLeagueBold',
                    fontSize: '0.56rem',
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    opacity: 0.6,
                  }}
                >
                  {tile.label}
                </Typography>
                <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: { xs: '1.1rem', sm: '1.25rem' }, lineHeight: 1.15 }}>
                  {tile.value}
                </Typography>
              </Box>
            ))}
          </Box>
        </Paper>

        {leagueTemplate?.players?.length ? (
          <Paper sx={{ p: { xs: 1.5, sm: 2 }, width: '100%' }}>
            <LeagueTemplateCard
              template={leagueTemplate}
              templatiness={templatiness ?? null}
              totalTeams={totalTeams}
              compact
              showGwPoints
              templateGwPoints={summary.template_gw_points}
              leagueAvgPoints={summary.avg}
            />
          </Paper>
        ) : null}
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
