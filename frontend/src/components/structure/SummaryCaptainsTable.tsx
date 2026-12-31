import React from 'react'
import { Box, Table, TableBody, TableCell, TableHead, TableRow, useMediaQuery, useTheme } from '@mui/material'
import type { Captain } from 'types/fpl/elements'
import { formatDecimal } from 'utils/numbers'
import { captainEoPct, captainGwPoints, captainPct, resolveLeagueTeamCount } from 'utils/leagueTeamCount'
import { shirtImageSrc } from 'utils/shirtSrc'

interface Props {
  captains: Captain[]
  totalTeams: number
  /** Phone Captains tab: no TSB% / Triple columns, so the table fits without side-scrolling */
  compact?: boolean
}

const SummaryCaptainsTable: React.FC<Props> = ({ captains, totalTeams, compact = false }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const leagueSize = resolveLeagueTeamCount(totalTeams, captains)
  const rows = React.useMemo(
    () =>
      [...captains]
        .filter((captain) => captain.player.id > 0)
        .sort((a, b) => {
          const pointsDiff = captainGwPoints(b) - captainGwPoints(a)
          if (pointsDiff !== 0) return pointsDiff
          return b.count - a.count
        }),
    [captains],
  )

  const cellSx = {
    fontFamily: 'PremierLeagueRegular',
    fontSize: isMobile ? '0.75rem' : '0.875rem',
    py: isMobile ? 0.75 : 1,
    px: isMobile ? 0.75 : 1.25,
    whiteSpace: 'nowrap' as const,
  }
  const headSx = {
    ...cellSx,
    fontFamily: 'PremierLeagueBold',
    fontWeight: 600,
    backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.02)',
  }

  return (
    <Box
      sx={{
        width: '100%',
        overflowX: compact ? 'hidden' : 'auto',
        // Phone: framed like the Preview captains table
        ...(compact && { border: '1px solid', borderColor: 'divider', borderRadius: 1, '& tbody tr:last-of-type td': { borderBottom: 0 } }),
      }}
    >
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell sx={{ ...headSx, width: 36 }} />
            <TableCell sx={headSx}>Player</TableCell>
            <TableCell sx={{ ...headSx, textAlign: 'center' }}>Pts</TableCell>
            <TableCell sx={{ ...headSx, textAlign: 'center' }}>Cap.</TableCell>
            <TableCell sx={{ ...headSx, textAlign: 'center' }}>Cap.%</TableCell>
            <TableCell sx={{ ...headSx, textAlign: 'center' }}>EO%</TableCell>
            {!compact && <TableCell sx={{ ...headSx, textAlign: 'center' }}>TSB%</TableCell>}
            {!compact && <TableCell sx={{ ...headSx, textAlign: 'center' }}>Triple</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((captain) => {
            const points = captainGwPoints(captain)
            const capPct = formatDecimal(captainPct(captain.count, totalTeams, captains))
            const eo = formatDecimal(captainEoPct(captain, leagueSize))
            const tsb = formatDecimal(parseFloat(captain.player.selected_by_percent ?? '0') || 0)
            return (
              <TableRow key={captain.player.id} hover>
                <TableCell sx={cellSx}>
                  <img
                    src={shirtImageSrc(captain.player.team ?? 0)}
                    alt=""
                    style={{ width: isMobile ? 18 : 22, height: isMobile ? 22 : 28, objectFit: 'contain', display: 'block' }}
                  />
                </TableCell>
                <TableCell sx={{ ...cellSx, fontFamily: 'PremierLeagueBold' }}>{captain.player.web_name}</TableCell>
                <TableCell sx={{ ...cellSx, textAlign: 'center', fontFamily: 'PremierLeagueBold' }}>{points}</TableCell>
                <TableCell sx={{ ...cellSx, textAlign: 'center', fontFamily: 'PremierLeagueBold' }}>{captain.count}</TableCell>
                <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{capPct}%</TableCell>
                <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{eo}%</TableCell>
                {!compact && <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{tsb}%</TableCell>}
                {!compact && <TableCell sx={{ ...cellSx, textAlign: 'center' }}>{captain.triple}</TableCell>}
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </Box>
  )
}

export default SummaryCaptainsTable
