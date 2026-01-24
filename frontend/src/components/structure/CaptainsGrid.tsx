import * as React from 'react'
import { Box, useTheme, useMediaQuery } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import type { Captain } from 'types/fpl/elements'
import { formatDecimal } from '../../utils/numbers'

interface Props {
  captains: Captain[]
  loading?: boolean
  totalTeams: number
}

const shirtUrl = (teamCode: number) =>
  `https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_${teamCode}-66.png`

const CaptainsGrid: React.FC<Props> = ({ captains, loading , totalTeams}) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isTablet = useMediaQuery(theme.breakpoints.down('md'))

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
      width: isMobile ? 60 : isTablet ? 90 : 120,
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

  return (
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
  )
}

export default CaptainsGrid
