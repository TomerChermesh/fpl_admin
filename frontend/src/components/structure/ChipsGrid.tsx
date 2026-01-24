import * as React from 'react'
import { Box, useTheme, useMediaQuery } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { type Chip, CHIP_LABEL, type ChipRow } from 'types/fpl/chips'
import { formatDecimal } from '../../utils/numbers'

interface Props {
  chips: Chip[]
  loading?: boolean
  totalTeams: number
}

const ChipsGrid: React.FC<Props> = ({ chips, loading, totalTeams }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))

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
        minWidth: isMobile ? 100 : 140,
        align: 'left',
        headerAlign: 'left',
        renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      )
    },
    {
        field: 'count',
        headerName: 'Count',
        width: isMobile ? 70 : 100,
        align: 'left',
        headerAlign: 'left',
        type: 'number',
        renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      )
    },
    {
        field: 'percentage',
        headerName: '%',
        width: isMobile ? 70 : 100,
        align: 'left',
        headerAlign: 'left',
        type: 'number',
        valueFormatter: (p) => `${p.value}%`,
    }
  ]

  return (
    <Box
        sx={{
            height: { xs: 250, sm: 300 },
            width: '100%',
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
    }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        disableSelectionOnClick
        hideFooter
        sortingOrder={['desc', 'asc']}
        initialState={{sorting: { sortModel: [{ field: 'count', sort: 'desc' }] }}}
        autoHeight={false}
        density={isMobile ? 'compact' : 'standard'}
      />
    </Box>
  )
}

export default ChipsGrid
