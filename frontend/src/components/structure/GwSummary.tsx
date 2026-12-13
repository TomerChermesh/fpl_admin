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
import SectionCard from 'components/structure/SectionCard'
import StatTile from 'components/structure/StatTile'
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
        <SectionCard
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

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2, width: '100%' }}>
          <GwPodium leaders={summary.leaders} />
          <BenchWarmers gaffer={summary.bench_gaffer} sheep={summary.bench_sheep} />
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
        <SectionCard title={`GW ${gameweek} Scores`}>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5 }}>
            {tiles(summary).map((tile) => (
              <StatTile key={tile.label} sx={{ px: 1.5, py: 1 }}>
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
              </StatTile>
            ))}
          </Box>
        </SectionCard>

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
