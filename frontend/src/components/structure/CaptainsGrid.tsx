import * as React from 'react'
import { Box, useTheme, useMediaQuery, IconButton, Tooltip } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import DownloadIcon from '@mui/icons-material/Download'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import { formatDecimal } from '../../utils/numbers'
import { exportLeagueInsightsImage } from '../../utils/exportImage'

interface Props {
  captains: Captain[]
  loading?: boolean
  totalTeams: number
  leagueName?: string
  gameweek?: string
  chips?: Chip[]
  onExport?: () => void
  showHeaderButton?: boolean
}

const shirtUrl = (teamCode: number) =>
  `https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_${teamCode}-66.png`

const CaptainsGrid: React.FC<Props> = ({ 
  captains, 
  loading, 
  totalTeams,
  leagueName,
  gameweek,
  chips,
  onExport,
  showHeaderButton = false
}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isTablet = useMediaQuery(theme.breakpoints.down('md'))
  const [exporting, setExporting] = React.useState(false)

  const handleExport = async () => {
    if (!leagueName || !gameweek || !chips || captains.length === 0) {
      return
    }

    setExporting(true)
    try {
      const isDarkMode = theme.palette.mode === 'dark'
      await exportLeagueInsightsImage({
        leagueName,
        gameweek,
        captains,
        chips,
        totalTeams,
        isDarkMode
      })
      if (onExport) {
        onExport()
      }
    } catch (error) {
      console.error('Export failed:', error)
    } finally {
      setExporting(false)
    }
  }

  const rows = captains.map(c => ({
    id: c.player.id,
    team_code: c.player.team_code,
    web_name: c.player.web_name,
    count: c.count,
    percentage: totalTeams ? formatDecimal((c.count / totalTeams) * 100) : 0,
    triple: c.triple,
    price: formatDecimal((c.player?.now_cost ?? 0) / 10),
    tsb: parseFloat(c.player.selected_by_percent ?? '0'),
    gwPoints: c.player.event_points
  }))

  const columns: GridColDef[] = [
    {
      field: 'team_code',
      headerName: '',
      width: isMobile ? 40 : 50,
      align: 'left',
      headerAlign: 'left',
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const teamCode = params.row.team_code
        return (
          <img
            src={shirtUrl(teamCode)}
            alt='shirt'
            loading='lazy'
            style={{ width: isMobile ? 24 : 32, height: isMobile ? 24 : 32, objectFit: 'contain', display: 'block' }}
          />
        )
      },
    },
    {
      field: 'web_name',
      headerName: 'Player',
      width: isMobile ? 100 : isTablet ? 140 : 175,
      minWidth: isMobile ? 80 : 120,
      align: 'left',
      headerAlign: 'left',
      renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      ),
    },
    {
      field: 'count',
      headerName: 'Count',
      width: isMobile ? 90 : 120,
      align: 'left',
      headerAlign: 'left',
      type: 'number',
      renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      ),
    },
    {
      field: 'percentage',
      headerName: '%',
      width: isMobile ? 60 : isTablet ? 90 : 120,
      align: 'left',
      headerAlign: 'left',
      type: 'number',
      valueFormatter: (p) => `${p.value}%`,
    },
    { 
      field: 'triple', 
      headerName: 'Triple', 
      width: isMobile ? 60 : isTablet ? 90 : 120, 
      align: 'left', 
      headerAlign: 'left', 
      type: 'number',
    },
    { 
      field: 'price', 
      headerName: 'Price', 
      width: isMobile ? 60 : isTablet ? 90 : 120, 
      align: 'left', 
      headerAlign: 'left', 
      type: 'number',
    },
    {
      field: 'tsb',
      headerName: 'TSB%',
      width: isMobile ? 60 : isTablet ? 90 : 120,
      align: 'left',
      headerAlign: 'left',
      type: 'number',
      valueFormatter: (p) => `${p.value}%`,
    },
    { 
      field: 'gwPoints', 
      headerName: 'GW Pts.', 
      width: isMobile ? 70 : isTablet ? 100 : 120, 
      align: 'left', 
      headerAlign: 'left', 
      type: 'number',
    },
  ]

  const canExport = leagueName && gameweek && chips && chips.length > 0 && captains.length > 0

  if (showHeaderButton && canExport) {
    return (
      <Tooltip title="Download as Image">
        <IconButton
          onClick={handleExport}
          disabled={exporting || loading}
          size="small"
          sx={{
            color: theme.palette.mode === 'dark' ? '#fff' : '#000',
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.04)'
            }
          }}
        >
          <DownloadIcon />
        </IconButton>
      </Tooltip>
    )
  }

  return (
    <Box>
      <Box
        sx={{
          height: { xs: '400px', sm: '500px', md: 'calc(100vh - 280px)' },
          width: '100%',
          overflowX: 'auto',
          '& .MuiDataGrid-columnHeaders': { 
            fontFamily: 'PremierLeagueBold',
            fontSize: isMobile ? '0.75rem' : '0.875rem',
          },
          '& .MuiDataGrid-cell': { 
            fontFamily: 'PremierLeagueRegular',
            fontSize: isMobile ? '0.75rem' : '0.875rem',
          },
          '& .MuiDataGrid-root': {
            fontSize: isMobile ? '0.75rem' : '0.875rem',
          },
          '& .MuiDataGrid-main': {
            overflowX: 'auto',
          },
        }}
      >
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          disableSelectionOnClick
          sortingOrder={['desc', 'asc']}
          hideFooter
          initialState={{sorting: { sortModel: [{ field: 'count', sort: 'desc' }] }}}
          autoHeight={false}
          density={isMobile ? 'compact' : 'standard'}
          sx={{
            minWidth: isMobile ? 800 : '100%',
          }}
        />
      </Box>
    </Box>
  )
}

export default CaptainsGrid
