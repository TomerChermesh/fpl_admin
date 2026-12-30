import * as React from 'react'
import { Box, Typography, useTheme } from '@mui/material'
import type { LeagueTransferStats, TransferHighlightPlayer } from 'types/fpl/transfers'
import { formatDecimal } from 'utils/numbers'
import { colors } from 'constants/colors'
import { radius, smallLabelSx } from 'constants/theme'
import CharacterRow from 'components/structure/CharacterRow'
import {
  BandwagonIcon,
  CHARACTER_ACCENT,
  GamblerIcon,
  PiggyBankIcon,
  ShownTheDoorIcon,
  TaxBillIcon,
  WheelerDealerIcon,
} from 'components/structure/CharacterIcons'
import { shirtImageSrc } from 'utils/shirtSrc'

interface Props {
  stats: LeagueTransferStats | null
  totalTeams: number
  /** Phone Transfers tab: tighter cards so all of them fit on one screen */
  compact?: boolean
}

const teamLabel = (count: number) => (count === 1 ? '1 team' : `${count} teams`)

const PlayersTitle: React.FC<{ players: TransferHighlightPlayer[] }> = ({ players }) => {
  if (!players.length) return <>—</>
  const names = players.map((p) => p.web_name).join(' / ')
  return (
    <Box
      component="span"
      title={names}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6, maxWidth: '100%', verticalAlign: 'middle' }}
    >
      <Box
        component="img"
        src={shirtImageSrc(players[0].team_id)}
        alt=""
        sx={{ width: 16, height: 20, objectFit: 'contain', flexShrink: 0 }}
      />
      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {names}
      </Box>
    </Box>
  )
}

const TransfersSummary: React.FC<Props> = ({ stats, totalTeams, compact = false }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'

  if (!stats) return null

  const leagueSize = totalTeams || 0
  const distribution = stats.penalty_cost_distribution ?? []
  const pointsBurned = distribution.reduce((sum, b) => sum + b.points * b.count, 0)

  const dealer = stats.most_gw_transfers
  const hit = stats.biggest_hit
  const moveSubtitle = (count: number, verb: string, tied: boolean) =>
    `${verb} by ${leagueSize ? `${Math.round((count / leagueSize) * 100)}%` : teamLabel(count)}${tied ? ' each' : ''}`

  const characters: { key: string; node: React.ReactNode }[] = []
  if (dealer?.count > 0) {
    characters.push({
      key: 'dealer',
      node: (
        <CharacterRow
          icon={<WheelerDealerIcon size={40} />}
          label="The Wheeler-Dealer"
          accent={CHARACTER_ACCENT.dealer}
          title={dealer.entry_name || '—'}
          subtitle={dealer.manager_name || 'Busiest in the market'}
          value={dealer.count}
          valueLabel={dealer.count === 1 ? 'transfer' : 'transfers'}
        />
      ),
    })
  }
  characters.push({
    key: 'saver',
    node: (
      <CharacterRow
        icon={<PiggyBankIcon size={40} />}
        label="The Piggy Bank"
        accent={CHARACTER_ACCENT.saver}
        title="Rolled a transfer"
        subtitle={
          leagueSize
            ? `${Math.round(stats.save_transfer_pct)}% · avg. ${formatDecimal(stats.avg_transfers)} transfers`
            : `Avg. ${formatDecimal(stats.avg_transfers)} transfers per team`
        }
        value={stats.save_transfer_count}
        valueLabel={stats.save_transfer_count === 1 ? 'team' : 'teams'}
      />
    ),
  })
  if (stats.most_transferred_in?.count > 0) {
    characters.push({
      key: 'bandwagon',
      node: (
        <CharacterRow
          icon={<BandwagonIcon size={40} />}
          label="The Bandwagon"
          accent={CHARACTER_ACCENT.bandwagon}
          title={<PlayersTitle players={stats.most_transferred_in.players} />}
          subtitle={moveSubtitle(stats.most_transferred_in.count, 'Brought in', stats.most_transferred_in.players.length > 1)}
          value={stats.most_transferred_in.count}
          valueLabel="in"
        />
      ),
    })
  }
  if (stats.most_transferred_out?.count > 0) {
    characters.push({
      key: 'door',
      node: (
        <CharacterRow
          icon={<ShownTheDoorIcon size={40} />}
          label="Shown the Door"
          accent={CHARACTER_ACCENT.door}
          title={<PlayersTitle players={stats.most_transferred_out.players} />}
          subtitle={moveSubtitle(stats.most_transferred_out.count, 'Sold', stats.most_transferred_out.players.length > 1)}
          value={stats.most_transferred_out.count}
          valueLabel="out"
        />
      ),
    })
  }
  // Hits and points burned are one story: one row for both
  const hasHit = !!hit && hit.points > 0
  const taxed = pointsBurned > 0 && stats.penalties_count > 0
  const avgTax = taxed ? formatDecimal(pointsBurned / stats.penalties_count) : ''
  const hitsSubtitle = !taxed
    ? 'No hits, no points burned'
    : `${teamLabel(stats.penalties_count)} paid up${leagueSize ? ` (${Math.round(stats.penalties_pct)}%)` : ''} · -${pointsBurned} pts, avg. -${avgTax}`
  characters.push({
    key: 'gambler',
    node: (
      <CharacterRow
        icon={hasHit ? <GamblerIcon size={40} /> : <TaxBillIcon size={40} />}
        label={hasHit ? 'The Gambler' : 'Tax Season'}
        accent={CHARACTER_ACCENT.gambler}
        title={hasHit ? hit.entry_name || '—' : 'Nobody gambled'}
        subtitle={hasHit ? hitsSubtitle : 'No hits, no points burned'}
        value={hasHit ? `-${hit.points}` : 0}
        valueColor={hasHit ? colors.CARMINE_RED : undefined}
        valueLabel={hasHit ? 'biggest hit' : 'pts hit'}
      />
    ),
  })

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: compact ? 1 : 1.5,
        ...(compact && {
          // Phone: one list of rows split by hairlines, not a stack of tiles
          '& .character-row': {
            py: 1,
            px: 0,
            gap: 1.5,
            bgcolor: 'transparent',
            border: 0,
            borderRadius: 0,
            borderBottom: '1px solid',
            borderColor: 'divider',
          },
          '& .transfers-grid > :last-of-type .character-row': { borderBottom: 0 },
          '& .character-row-icon': { width: 46, height: 46, borderRadius: '12px' },
          '& .character-row-icon svg': { width: 36, height: 36 },
          '& .character-row .MuiTypography-root': { lineHeight: 1.25 },
        }),
      }}
    >
      <Box
        className='transfers-grid'
        sx={{
          display: 'grid',
          gridTemplateColumns: compact ? 'minmax(0, 1fr)' : { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' },
          gap: compact ? 0 : 1.5,
        }}
      >
        {characters.map((c, i) => (
          <Box
            key={c.key}
            sx={{
              display: 'grid',
              gridColumn: compact ? 'auto' : { sm: i === characters.length - 1 && characters.length % 2 === 1 ? 'span 2' : 'auto' },
            }}
          >
            {c.node}
          </Box>
        ))}
      </Box>

      {distribution.length > 0 ? (
        <Box>
          <Typography
            sx={{
              ...smallLabelSx,
              fontSize: '0.8rem',
              color: 'text.secondary',
              mb: 0.75,
            }}
          >
            Minus breakdown
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {distribution.map((bucket) => {
              const pct = leagueSize ? (bucket.count / leagueSize) * 100 : 0
              return (
                <Box
                  key={bucket.points}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'baseline',
                    gap: 0.75,
                    borderRadius: `${radius.pill}px`,
                    px: 1.25,
                    py: 0.5,
                    background: isDark ? 'rgba(180,54,49,0.1)' : 'rgba(180,54,49,0.06)',
                    border: '1px solid',
                    borderColor: isDark ? 'rgba(180,54,49,0.22)' : 'rgba(180,54,49,0.14)',
                  }}
                >
                  <Typography
                    component="span"
                    sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', color: colors.CARMINE_RED, lineHeight: 1 }}
                  >
                    −{bucket.points}
                  </Typography>
                  <Typography
                    component="span"
                    sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.72rem', lineHeight: 1, color: 'text.primary' }}
                  >
                    {teamLabel(bucket.count)}
                    {leagueSize ? ` · ${formatDecimal(pct)}%` : null}
                  </Typography>
                </Box>
              )
            })}
          </Box>
        </Box>
      ) : null}
    </Box>
  )
}

export default TransfersSummary
