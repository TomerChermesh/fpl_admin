import * as React from 'react'
import { Box, Typography } from '@mui/material'
import type { LeagueTransferStats, TransferHighlightPlayer } from 'types/fpl/transfers'
import { formatDecimal } from 'utils/numbers'
import { colors } from 'constants/colors'
import CharacterRow from 'components/structure/CharacterRow'
import Hero from 'components/broadcast/Hero'
import Shirt from 'components/broadcast/Shirt'
import CountUp from 'components/structure/CountUp'
import { DOWN, GLASS, UP, captionSx } from 'components/broadcast/tokens'
import {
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
  /** Desktop and export: bigger headline, strips in two columns */
  wide?: boolean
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

const TransfersSummary: React.FC<Props> = ({ stats, totalTeams, wide = false }) => {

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
          index={0}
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
        index={1}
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
  if (stats.most_transferred_out?.count > 0) {
    characters.push({
      key: 'door',
      node: (
        <CharacterRow
          index={2}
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
        index={3}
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

  // The Bandwagon is the headline: the player most brought in, with his shirt
  const bandwagon = stats.most_transferred_in?.count > 0 ? stats.most_transferred_in : null
  const hero = bandwagon ? (
    <Hero
      size={wide ? 'lg' : 'sm'}
      visual={<Shirt team={bandwagon.players[0].team_id} size={wide ? 130 : 100} />}
      caption="The Bandwagon · most brought in"
      title={bandwagon.players.map((p) => p.web_name).join(' / ')}
      big={
        <>
          +<CountUp value={bandwagon.count} />
        </>
      }
      bigColor={UP}
      sub={`${moveSubtitle(bandwagon.count, 'Brought in', bandwagon.players.length > 1)}${leagueSize ? ' of the league' : ''}`}
    />
  ) : null

  return (
    <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: wide ? 2.5 : 1.75, color: '#fff' }}>
      {hero}
      <Box
        className='transfers-grid'
        sx={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: wide ? 1 : 0.75 }}
      >
        {characters.map((c) => (
          <React.Fragment key={c.key}>{c.node}</React.Fragment>
        ))}
      </Box>

      {distribution.length > 0 ? (
        <Box>
          <Typography sx={{ ...captionSx, mb: 0.75 }}>Minus breakdown</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {distribution.map((bucket) => {
              const pct = leagueSize ? (bucket.count / leagueSize) * 100 : 0
              return (
                <Box
                  key={bucket.points}
                  sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.75, borderRadius: '999px', px: 1.25, py: 0.5, background: GLASS }}
                >
                  <Typography component="span" sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', color: DOWN, lineHeight: 1 }}>
                    −{bucket.points}
                  </Typography>
                  <Typography component="span" sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.72rem', lineHeight: 1 }}>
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
