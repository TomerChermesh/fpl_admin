import * as React from 'react'
import { Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, useTheme, useMediaQuery } from '@mui/material'
import { DataGrid, GridColDef } from '@mui/x-data-grid'
import { type Chip, CHIP_LABEL, CHIP_ICON, type ChipRow, type ChipType } from 'types/fpl/chips'
import { formatDecimal } from '../../utils/numbers'

interface Props {
  chips: Chip[]
  loading?: boolean
  totalTeams: number
  /** Phone Chips tab: a plain table styled like the captains table */
  compact?: boolean
}

const ChipsGrid: React.FC<Props> = ({ chips, loading, totalTeams, compact = false }) => {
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

  if (compact) {
    const isDark = theme.palette.mode === 'dark'
    const cellSx = { fontFamily: 'PremierLeagueRegular', fontSize: '0.8rem', py: 1, borderColor: 'divider' }
    const headSx = {
      ...cellSx,
      fontFamily: 'PremierLeagueBold',
      fontWeight: 600,
      backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
    }
    const sorted = [...rows].sort((a, b) => b.count - a.count)
    return (
      <TableContainer sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell sx={{ ...headSx, width: 36 }} />
              <TableCell sx={headSx}>Chip</TableCell>
              <TableCell sx={{ ...headSx, textAlign: 'center' }}>Used</TableCell>
              <TableCell sx={{ ...headSx, textAlign: 'center' }}>Used %</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sorted.map((r, rowIndex) => {
              const icon = CHIP_ICON[r.chip as ChipType]
              return (
                <TableRow key={r.id} className='motion-row' style={{ animationDelay: `${120 + rowIndex * 50}ms` }}>
                  <TableCell sx={{ ...cellSx, width: 36, pr: 0 }}>
                    {icon && <img src={icon} alt="" style={{ width: 20, height: 20, objectFit: 'contain', display: 'block' }} />}
                  </TableCell>
                  <TableCell sx={{ ...cellSx, fontFamily: 'PremierLeagueBold' }}>{r.chipLabel}</TableCell>
                  <TableCell sx={{ ...cellSx, textAlign: 'center', fontFamily: 'PremierLeagueBold' }}>{r.count}</TableCell>
                  <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{totalTeams ? formatDecimal((r.count / totalTeams) * 100) : 0}%</TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </TableContainer>
    )
  }

  const columns: GridColDef<ChipRow>[] = [
    {
        field: 'chipLabel',
        headerName: 'Chip',
        // Flexible widths: the card sits in the narrow side column, so fixed widths overflowed
        flex: 1.4,
        minWidth: 120,
        align: 'left',
        headerAlign: 'left',
        renderCell: (params) => {
          const icon = CHIP_ICON[params.row.chip as ChipType]
          return (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {icon && <img src={icon} alt={params.value} style={{ width: isMobile ? 16 : 20, height: isMobile ? 16 : 20, objectFit: 'contain' }} />}
              <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
            </Box>
          )
        },
    },
    {
        field: 'count',
        headerName: 'Used',
        flex: 0.8,
        minWidth: 72,
        align: 'center',
        headerAlign: 'center',
        type: 'number',
        renderCell: (params) => (
        <span style={{ fontFamily: 'PremierLeagueBold', fontSize: isMobile ? '0.75rem' : '0.875rem' }}>{params.value}</span>
      )
    },
    {
        field: 'percentage',
        headerName: '%',
        flex: 0.7,
        minWidth: 58,
        align: 'center',
        headerAlign: 'center',
        type: 'number',
        valueFormatter: (value) => `${value}%`,
    }
  ]

  return (
    <Box
        sx={{
            width: '100%',
            pb: 1,
            // Data Grid v8+ paints the header and the grid in its own grey; keep the page's colour behind the
            // header and a transparent grid, as before
            '& .MuiDataGrid-columnHeaders': { 
              fontFamily: 'PremierLeagueBold',
              fontSize: isMobile ? '0.75rem' : '0.875rem',
            },
            '& .MuiDataGrid-cell': { 
              fontFamily: 'PremierLeagueRegular',
              fontSize: isMobile ? '0.75rem' : '0.875rem',
            },
            // Tighter cell padding so the three columns fit the narrow side column
            '& .MuiDataGrid-cell, & .MuiDataGrid-columnHeader': { px: 1 },
            '& .MuiDataGrid-root': {
              fontSize: isMobile ? '0.75rem' : '0.875rem',
              // Data Grid v8+ paints the header and the grid in its own grey; keep the page's colour behind
              // the header and a transparent grid, as before
              '--DataGrid-t-header-background-base': theme.palette.background.default,
              '--DataGrid-t-color-background-base': 'transparent',
            },
    }}>
      <DataGrid
        rows={rows}
        columns={columns}
        loading={loading}
        disableRowSelectionOnClick
        hideFooter
        sortingOrder={['desc', 'asc']}
        autoHeight
        initialState={{sorting: { sortModel: [{ field: 'count', sort: 'desc' }] }}}
        rowHeight={isMobile ? 36 : 44}
      />
    </Box>
  )
}

export default ChipsGrid
