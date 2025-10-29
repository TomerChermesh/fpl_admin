import * as React from 'react'
import { Box } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import type { Captain } from 'types/fpl/elements'
import {formatDecimal} from "../../utils/numbers";

interface Props {
  captains: Captain[]
  loading?: boolean
  totalTeams: number
}

const shirtUrl = (teamCode: number) =>
  `https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_${teamCode}-66.png`

const CaptainsGrid: React.FC<Props> = ({ captains, loading , totalTeams}) => {
  const rows = captains.map((c) => ({
    id: c.player.id,
    team_code: c.player.team_code,
    web_name: c.player.web_name,
    count: c.count,
    percentage: totalTeams ? formatDecimal((c.count / totalTeams) * 100) : 0,
    triple: c.triple,
    price: formatDecimal(Number(c.player.now_cost / 10 ?? 0)),
    tsb: parseFloat(c.player.selected_by_percent ?? '0'),
    gwPoints: c.player.event_points
  }))

  const columns: GridColDef[] = [
    {
      field: 'team_code',
      headerName: '',
      width: 56,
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
            style={{ width: 32, height: 32, objectFit: 'contain', display: 'block' }}
          />
        )
      },
    },
    {
      field: 'web_name',
      headerName: 'Player',
      width: 180,
      minWidth: 120,
      align: 'left',
      headerAlign: 'left',
      renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold' }}>{params.value}</span>
      ),
    },
    {
      field: 'count',
      headerName: 'Count',
      width: 120, align: 'left',
      headerAlign: 'left',
      type: 'number',
      renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold' }}>{params.value}</span>
      ),
    },
    {
      field: 'percentage',
      headerName: '%',
      width: 120,
      align: 'left',
      headerAlign: 'left',
      type: 'number',
      valueFormatter: (p) => `${p.value}%`,
    },
    { field: 'triple', headerName: 'Triple', width: 120, align: 'left', headerAlign: 'left', type: 'number' },
    { field: 'price', headerName: 'Price', width: 120, align: 'left', headerAlign: 'left', type: 'number' },
    {
      field: 'tsb',
      headerName: 'TSB%',
      width: 120,
      align: 'left',
      headerAlign: 'left',
      type: 'number',
      valueFormatter: (p) => `${p.value}%`,
    },
    { field: 'gwPoints', headerName: 'GW Pts.', width: 120, align: 'left', headerAlign: 'left', type: 'number' },
  ]

  return (
    <Box
      sx={{
        height: 'calc(100vh - 260px)',
        width: '100%',
        '& .MuiDataGrid-columnHeaders': { fontFamily: 'PremierLeagueBold'},
        '& .MuiDataGrid-cell': { fontFamily: 'PremierLeagueRegular' },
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
      />
    </Box>
  )
}

export default CaptainsGrid
