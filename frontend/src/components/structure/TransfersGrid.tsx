import * as React from 'react'
import { Box, Skeleton, Typography, useMediaQuery, useTheme } from '@mui/material'
import type { LeagueTransferStats, TransferHighlightPlayer } from 'types/fpl/transfers'
import { formatDecimal } from '../../utils/numbers'
import { colors } from 'constants/colors'
import { smallLabelSx } from 'constants/theme'
import { shirtImageSrc } from 'utils/shirtSrc'

interface Props {
  stats: LeagueTransferStats | null
  loading?: boolean
}

type RowStyle = {
  gradient: string
  accent: string
}

const TransfersGrid: React.FC<Props> = ({ stats, loading }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isDark = theme.palette.mode === 'dark'

  const rowStyles = React.useMemo(
    (): RowStyle[] => [
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(49,175,180,0.35) 0%, rgba(0,50,58,0.92) 55%, rgba(0,34,41,0.98) 100%)'
          : 'linear-gradient(90deg, rgba(49,175,180,0.35) 0%, rgba(255,255,255,0.95) 100%)',
        accent: colors.MOONSTONE
      },
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(100,149,237,0.35) 0%, rgba(0,34,41,0.92) 100%)'
          : 'linear-gradient(90deg, rgba(100,149,237,0.28) 0%, rgba(255,255,255,0.96) 100%)',
        accent: '#5B7FD1'
      },
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(180,54,49,0.38) 0%, rgba(0,34,41,0.94) 100%)'
          : 'linear-gradient(90deg, rgba(180,54,49,0.22) 0%, rgba(255,255,255,0.96) 100%)',
        accent: colors.CARMINE_RED
      },
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(255,183,77,0.28) 0%, rgba(0,34,41,0.94) 100%)'
          : 'linear-gradient(90deg, rgba(255,183,77,0.32) 0%, rgba(255,255,255,0.96) 100%)',
        accent: '#FFB74D'
      },
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(49,175,180,0.25) 0%, rgba(0,50,58,0.88) 100%)'
          : 'linear-gradient(90deg, rgba(49,175,180,0.3) 0%, rgba(255,255,255,0.94) 100%)',
        accent: colors.MOONSTONE
      },
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(100,149,237,0.3) 0%, rgba(0,34,41,0.9) 100%)'
          : 'linear-gradient(90deg, rgba(100,149,237,0.28) 0%, rgba(255,255,255,0.96) 100%)',
        accent: '#5B7FD1'
      },
      {
        gradient: isDark
          ? 'linear-gradient(90deg, rgba(180,54,49,0.28) 0%, rgba(0,34,41,0.92) 100%)'
          : 'linear-gradient(90deg, rgba(180,54,49,0.2) 0%, rgba(255,255,255,0.96) 100%)',
        accent: colors.CARMINE_RED
      }
    ],
    [isDark]
  )

  if (loading && !stats) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, width: '100%' }}>
        {Array.from({ length: 7 }).map((_, k) => (
          <Skeleton key={k} variant='rounded' height={isMobile ? 50 : 54} sx={{ borderRadius: 2 }} />
        ))}
      </Box>
    )
  }

  if (!stats) {
    return null
  }

  const avgPen =
    stats.penalties_count > 0 ? formatDecimal(stats.avg_penalty_points) : '—'

  const shirtSize = isMobile ? 18 : 22

  const PlayerCell = ({ players }: { players: TransferHighlightPlayer[] }) => {
    if (!players.length) {
      return (
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: { xs: '0.78rem', sm: '0.86rem' },
            lineHeight: 1
          }}>—
                  </Typography>
      );
    }
    if (players.length >= 2) {
      return (
        <Typography
          sx={{
            fontFamily: 'PremierLeagueBold',
            fontSize: { xs: '0.78rem', sm: '0.86rem' },
            lineHeight: 1
          }}>
          {players.length}Players
                  </Typography>
      );
    }
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.15, minWidth: 0 }}>
        {players.map(p => (
          <Box key={p.player_id} sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, overflow: 'hidden' }}>
            {p.team_id > 0 && (
              <img
                src={shirtImageSrc(p.team_id)}
                alt=''
                style={{ width: shirtSize, height: shirtSize, objectFit: 'contain', flexShrink: 0 }}
              />
            )}
            <Typography
              noWrap
              sx={{
                fontFamily: 'PremierLeagueBold',
                fontSize: { xs: '0.78rem', sm: '0.88rem' },
                lineHeight: 1.3
              }}>
              {p.web_name || '—'}
            </Typography>
          </Box>
        ))}
      </Box>
    )
  }

  const rows: {
    key: string
    title: string
    center?: React.ReactNode
    right: React.ReactNode
  }[] = [
    {
      key: 'save',
      title: 'Saved a transfer',
      right: stats.save_transfer_count, 
      center: (<Typography
        noWrap
        sx={{
          fontFamily: 'PremierLeagueBold',
          fontSize: { xs: '0.78rem', sm: '0.88rem' },
          lineHeight: 1
        }}>{formatDecimal(stats.save_transfer_pct)}%</Typography>)
    },
    {
      key: 'avgtr',
      title: 'Avg. GW transfers',
      right: formatDecimal(stats.avg_transfers)
    },
    {
      key: 'pen',
      title: 'Took a points hit',
      right: stats.penalties_count,
      center: ( <Typography
        noWrap
        sx={{
          fontFamily: 'PremierLeagueBold',
          fontSize: { xs: '0.78rem', sm: '0.88rem' },
          lineHeight: 1
        }}>{formatDecimal(stats.penalties_pct)}%</Typography>)
    },
    {
      key: 'avgpen',
      title: 'Avg. GW transfer cost',
      right: avgPen
    },
    {
      key: 'mostgw',
      title: 'Most GW transfers',
      center: (
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0, gap: 0.1 }}>
          <Typography
            noWrap
            sx={{
              fontFamily: 'PremierLeagueBold',
              fontSize: { xs: '0.78rem', sm: '0.88rem' },
              lineHeight: 1
            }}>
            {stats.most_gw_transfers.entry_name || '—'}
          </Typography>
          {stats.most_gw_transfers.manager_name ? (
            <Typography
              noWrap
              sx={{
                fontFamily: 'PremierLeagueRegular',
                fontSize: { xs: '0.64rem', sm: '0.7rem' },
                color: 'text.secondary',
                lineHeight: 1
              }}>
              {stats.most_gw_transfers.manager_name}
            </Typography>
          ) : null}
        </Box>
      ),
      right: stats.most_gw_transfers.count
    },
    {
      key: 'in',
      title: 'Most transferred in',
      center: <PlayerCell players={stats.most_transferred_in.players} />,
      right: stats.most_transferred_in.count || '—'
    },
    {
      key: 'out',
      title: 'Most transferred out',
      center: <PlayerCell players={stats.most_transferred_out.players} />,
      right: stats.most_transferred_out.count || '—'
    }
  ]

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25, width: '100%' }}>
      {rows.map((row, index) => {
        const rs = rowStyles[index] ?? rowStyles[0]
        return (
          <Box
            key={row.key}
            sx={{
              position: 'relative',
              borderRadius: 2,
              px: { xs: 1.5, sm: 2 },
              py: { xs: 0.7, sm: 0.9 },
              minHeight: { xs: 38, sm: 42 },
              background: rs.gradient,
              border: '1px solid',
              borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,34,41,0.08)',
              boxShadow: isDark ? '0 4px 14px rgba(0,0,0,0.22)' : '0 2px 8px rgba(0,34,41,0.06)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: { xs: 1, sm: 1.5 }
            }}
          >
            {/* accent circle top-right */}
            <Box
              sx={{
                position: 'absolute',
                top: -24,
                right: -24,
                width: 88,
                height: 88,
                borderRadius: '50%',
                background: rs.accent,
                opacity: isDark ? 0.12 : 0.16,
                pointerEvents: 'none'
              }}
            />
            {/* accent line bottom */}
            <Box
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                height: 3,
                width: '100%',
                borderRadius: '0 0 8px 8px',
                background: `linear-gradient(90deg, ${rs.accent} 0%, transparent 60%)`,
                opacity: 0.75,
                pointerEvents: 'none'
              }}
            />

            {/* Left: title */}
            <Typography
              sx={{
                position: 'relative',
                zIndex: 1,
                flex: { xs: '0 0 40%', sm: '0 0 35%' },
                minWidth: 0,
                ...smallLabelSx,
                fontSize: isMobile ? '0.72rem' : '0.78rem',
                color: 'text.secondary',
                lineHeight: 1,
                pr: 1.5
              }}
            >
              {row.title}
            </Typography>

            {/* Center: optional player/team content */}
            {row.center ? (
              <Box
                sx={{
                  position: 'relative',
                  zIndex: 1,
                  flex: 1,
                  minWidth: 0,
                  overflow: 'hidden'
                }}
              >
                {row.center}
              </Box>
            ) : (
              <Box sx={{ flex: 1 }} />
            )}

            {/* Right: value */}
            <Typography
              sx={{
                position: 'relative',
                zIndex: 1,
                flexShrink: 0,
                fontFamily: 'PremierLeagueBold',
                fontSize: { xs: '0.82rem', sm: '0.95rem' },
                color: isDark ? 'primary.light' : 'text.primary',
                textAlign: 'right',
                whiteSpace: 'nowrap'
              }}
            >
              {row.right}
            </Typography>
          </Box>
        )
      })}
    </Box>
  )
}

export default TransfersGrid
