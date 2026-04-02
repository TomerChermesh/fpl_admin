import * as React from 'react'
import { Box, useTheme, useMediaQuery, IconButton, Tooltip } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import DownloadIcon from '@mui/icons-material/Download'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import type { LeagueTransferStats } from 'types/fpl/transfers'
import { formatDecimal } from '../../utils/numbers'
import { exportLeagueInsightsImage } from '../../utils/exportImage'
import { shirtImageSrc } from 'utils/shirtSrc'

interface Props {
  captains: Captain[]
  loading?: boolean
  totalTeams: number
  leagueName?: string
  gameweek?: string
  chips?: Chip[]
  transferStats?: LeagueTransferStats | null
  onExport?: () => void
  showHeaderButton?: boolean
}


const CaptainsGrid: React.FC<Props> = ({ 
  captains, 
  loading, 
  totalTeams,
  leagueName,
  gameweek,
  chips,
  transferStats,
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
        chips: chips ?? [],
        transferStats: transferStats ?? null,
        totalTeams,
        isDarkMode,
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
    team: c.player.team,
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
      // 24px image + cell padding — 30px caused overflow into Player + sticky overlap
      width: isMobile ? 44 : 50,
      align: 'center',
      headerAlign: 'center',
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      renderCell: (params) => {
        const tid = params.row.team as number
        if (tid == null) return null
        return (
          <img
            src={shirtImageSrc(tid)}
            alt='shirt'
            style={{ width: isMobile ? 24 : 32, height: isMobile ? 24 : 32, objectFit: 'contain', display: 'block' }}
          />
        )
      },
    },
    {
      field: 'web_name',
      headerName: 'Player',
      width: isMobile ? 120 : isTablet ? 100 : 120,
      minWidth: isMobile ? 100 : 120,
      align: 'left',
      headerAlign: 'left',
      renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      ),
    },
    {
      field: 'count',
      headerName: 'Count',
      width: isMobile ? 90 : 110,
      align: 'center',
      headerAlign: 'center',
      type: 'number',
      renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      ),
    },
    {
      field: 'percentage',
      headerName: '%',
      width: isMobile ? 70 : isTablet ? 70 : 80,
      align: 'center',
      headerAlign: 'center',
      type: 'number',
      valueFormatter: (p) => `${p.value}%`,
    },
    { 
      field: 'triple', 
      headerName: 'Triple', 
      width: isMobile ? 60 : isTablet ? 90 : 110, 
      align: 'center', 
      headerAlign: 'center', 
      type: 'number',
    },
    { 
      field: 'price', 
      headerName: 'Price', 
      width: isMobile ? 60 : isTablet ? 90 : 100, 
      align: 'center', 
      headerAlign: 'center', 
      type: 'number',
    },
    {
      field: 'tsb',
      headerName: 'TSB%',
      width: isMobile ? 60 : isTablet ? 90 : 110,
      align: 'center',
      headerAlign: 'center',
      type: 'number',
      valueFormatter: (p) => `${p.value.toFixed(1)}%`,
    },
    { 
      field: 'gwPoints', 
      headerName: 'GW Pts.', 
      width: isMobile ? 70 : isTablet ? 100 : 120, 
      align: 'center', 
      headerAlign: 'center', 
      type: 'number',
    },
  ]

  const canExport = leagueName && gameweek && captains.length > 0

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

  // Must match column `width` for team_code — second column sticks at end of first column
  const shirtColWidth = isMobile ? 44 : 50
  const bg = theme.palette.background.paper
  const shadow = `2px 0 4px -2px ${theme.palette.mode === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.15)'}`

  return (
    <Box
      sx={{
        width: '100%',
        pb: 2.5,
        overflowX: 'auto',
        touchAction: 'pan-x pan-y',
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
        // Rows + virtual scroller must NOT clip — otherwise sticky applies to the wrong
        // scrollport and only headers (different subtree) appear frozen.
        '& .MuiDataGrid-main, & .MuiDataGrid-row, & .MuiDataGrid-virtualScroller': {
          overflow: 'visible !important',
        },
        '& .MuiDataGrid-columnHeaders, & .MuiDataGrid-columnHeadersInner': {
          overflow: 'clip !important',
        },
        // Freeze shirt — overflow hidden keeps image inside column; no spill onto Player (wider col = 44px)
        '& .MuiDataGrid-cell[data-field="team_code"], & .MuiDataGrid-columnHeader[data-field="team_code"]': {
          position: 'sticky',
          left: 0,
          zIndex: 6,
          backgroundColor: bg,
        },
        '& .MuiDataGrid-cell[data-field="team_code"]': {
          overflow: 'hidden',
        },
        '& .MuiDataGrid-columnHeader[data-field="team_code"]': {
          zIndex: 8,
        },
        '& .MuiDataGrid-cell[data-field="web_name"], & .MuiDataGrid-columnHeader[data-field="web_name"]': {
          position: 'sticky',
          left: shirtColWidth,
          zIndex: 5,
          backgroundColor: bg,
          boxShadow: shadow,
        },
        '& .MuiDataGrid-cell[data-field="web_name"]': {
          overflow: 'visible',
          textOverflow: 'clip',
        },
        '& .MuiDataGrid-columnHeader[data-field="web_name"]': {
          zIndex: 7,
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
        initialState={{ sorting: { sortModel: [{ field: 'count', sort: 'desc' }] } }}
        autoHeight
        density={isMobile ? 'compact' : 'standard'}
        sx={{
          minWidth: isMobile ? 580 : 800,
          ...(isMobile && {
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
          }),
        }}
      />
    </Box>
  )
}

export default CaptainsGrid
