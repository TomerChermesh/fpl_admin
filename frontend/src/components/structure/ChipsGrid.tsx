import * as React from 'react'
import { Box } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { type Chip, CHIP_LABEL, type ChipRow } from 'types/fpl/chips'
import { formatDecimal } from '../../utils/numbers'

interface Props {
  chips: Chip[]
  loading?: boolean
  totalTeams: number
}

const ChipsGrid: React.FC<Props> = ({ chips, loading, totalTeams }) => {
  const rows: ChipRow[] = chips.map((c) => {
    return {
      id: c.chip,
      chip: c.chip,
      chipLabel: CHIP_LABEL[c.chip],
      count: c.count,
      percentage: totalTeams ? formatDecimal((c.count / totalTeams) * 100) : 0
    }
  })

  const columns: GridColDef<ChipRow>[] = [
    {
        field: 'chipLabel',
        headerName: 'Chip',
        flex: 1,
        minWidth: 140,
        align: 'left',
        headerAlign: 'left',
        renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold' }}>{params.value}</span>
      )
    },
    {
        field: 'count',
        headerName: 'Count',
        width: 100,
        align: 'left',
        headerAlign: 'left',
        type: 'number',
        renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold' }}>{params.value}</span>
      )
    },
    {
        field: 'percentage',
        headerName: '%',
        width: 100,
        align: 'left',
        headerAlign: 'left',
        type: 'number',
        valueFormatter: (p) => `${p.value}%`,
    }
  ]

  return (
    <Box
        sx={{
            height: 300,
            width: '100%',
            '& .MuiDataGrid-columnHeaders': { fontFamily: 'PremierLeagueBold' },
            '& .MuiDataGrid-cell': { fontFamily: 'PremierLeagueRegular' }
    }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        disableSelectionOnClick
        hideFooter
        sortingOrder={['desc', 'asc']}
        initialState={{sorting: { sortModel: [{ field: 'count', sort: 'desc' }] }}}
      />
    </Box>
  )
}

export default ChipsGrid
