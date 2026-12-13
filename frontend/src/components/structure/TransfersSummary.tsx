import * as React from 'react'
import { Box, Typography, useMediaQuery, useTheme } from '@mui/material'
import type { LeagueTransferStats, TransferHighlightPlayer } from 'types/fpl/transfers'
import { formatDecimal } from 'utils/numbers'
import { colors } from 'constants/colors'
import { radius } from 'constants/theme'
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
}

const teamLabel = (count: number) => (count === 1 ? '1 team' : `${count} teams`)

const PlayersTitle: React.FC<{ players: TransferHighlightPlayer[] }> = ({ players }) => {
  if (!players.length) return <>—</>
  const [first, ...rest] = players
  return (
    <Box
      component="span"
      title={players.map((p) => p.web_name).join(', ')}
      sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.6, maxWidth: '100%', verticalAlign: 'middle' }}
    >
      <Box
        component="img"
        src={shirtImageSrc(first.team_id)}
        alt=""
        sx={{ width: 16, height: 20, objectFit: 'contain', flexShrink: 0 }}
      />
      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {first.web_name}
        {rest.length ? (
          <Box component="span" sx={{ fontFamily: 'PremierLeagueRegular', opacity: 0.65 }}>
            {' '}+{rest.length}
          </Box>
        ) : null}
      </Box>
    </Box>
  )
}

const TransfersSummary: React.FC<Props> = ({ stats, totalTeams }) => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'))
  const isDark = theme.palette.mode === 'dark'

  if (!stats) return null

  const leagueSize = totalTeams || 0
  const distribution = stats.penalty_cost_distribution ?? []
  const pointsBurned = distribution.reduce((sum, b) => sum + b.points * b.count, 0)

  const dealer = stats.most_gw_transfers
  const hit = stats.biggest_hit
  const moveSubtitle = (count: number, verb: string) =>
    leagueSize ? `${verb} by ${Math.round((count / leagueSize) * 100)}%` : `${verb} by ${teamLabel(count)}`

  const characters: { key: string; node: React.ReactNode }[] = []
  if (dealer?.count > 0) {
    characters.push({
      key: 'dealer',
      node: (
        <CharacterRow
          icon={<WheelerDealerIcon size={44} />}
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
  if (hit && hit.points > 0) {
    characters.push({
      key: 'gambler',
      node: (
        <CharacterRow
          icon={<GamblerIcon size={44} />}
          label="The Gambler"
          accent={CHARACTER_ACCENT.gambler}
          title={hit.entry_name || '—'}
          subtitle={hit.manager_name || 'Biggest hit this GW'}
          value={`-${hit.points}`}
          valueColor={colors.CARMINE_RED}
          valueLabel="pts hit"
        />
      ),
    })
  }
  if (stats.most_transferred_in?.count > 0) {
    characters.push({
      key: 'bandwagon',
      node: (
        <CharacterRow
          icon={<BandwagonIcon size={44} />}
          label="The Bandwagon"
          accent={CHARACTER_ACCENT.bandwagon}
          title={<PlayersTitle players={stats.most_transferred_in.players} />}
          subtitle={moveSubtitle(stats.most_transferred_in.count, 'Brought in')}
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
          icon={<ShownTheDoorIcon size={44} />}
          label="Shown the Door"
          accent={CHARACTER_ACCENT.door}
          title={<PlayersTitle players={stats.most_transferred_out.players} />}
          subtitle={moveSubtitle(stats.most_transferred_out.count, 'Sold')}
          value={stats.most_transferred_out.count}
          valueLabel="out"
        />
      ),
    })
  }
  characters.push({
    key: 'saver',
    node: (
      <CharacterRow
        icon={<PiggyBankIcon size={44} />}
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
  if (pointsBurned > 0) {
    characters.push({
      key: 'taxes',
      node: (
        <CharacterRow
          icon={<TaxBillIcon size={44} />}
          label="Tax Season"
          accent={CHARACTER_ACCENT.taxes}
          title={`${teamLabel(stats.penalties_count)} paid up`}
          subtitle={
            leagueSize
              ? `${Math.round(stats.penalties_pct)}% · avg. -${formatDecimal(pointsBurned / stats.penalties_count)} each`
              : `Avg. -${formatDecimal(pointsBurned / stats.penalties_count)} each`
          }
          value={`-${pointsBurned}`}
          valueColor={colors.CARMINE_RED}
          valueLabel="total pts burned"
        />
      ),
    })
  }

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
        {characters.map((c, i) => (
          <Box
            key={c.key}
            sx={{
              display: 'grid',
              gridColumn: { sm: i === characters.length - 1 && characters.length % 2 === 1 ? 'span 2' : 'auto' },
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
              fontFamily: 'PremierLeagueBold',
              fontSize: isMobile ? '0.58rem' : '0.62rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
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
