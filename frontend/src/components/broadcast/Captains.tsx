import * as React from 'react'
import { Box, ButtonBase } from '@mui/material'
import type { Captain } from 'types/fpl/elements'
import Hero from 'components/broadcast/Hero'
import Strip from 'components/broadcast/Strip'
import Shirt from 'components/broadcast/Shirt'
import CaptainSheet from 'components/broadcast/CaptainSheet'
import CountUp from 'components/structure/CountUp'
import { FPL_PURPLE } from 'components/broadcast/tokens'
import { captainPct } from 'utils/leagueTeamCount'
import { captainDetails, captainMultiplierTotalOf } from 'utils/captainDetails'

interface Props {
  captains: Captain[]
  totalTeams: number
  gameweek?: string
  captainMultiplierTotal?: number
  userPickMultipliers?: Record<number, number>
  viewerInLeague?: boolean
  /** Desktop and export: bigger hero, strips in two columns */
  wide?: boolean
}

const sortCaptains = (list: Captain[]) =>
  [...list].sort((a, b) => b.count - a.count || b.triple - a.triple || (a.player.web_name ?? '').localeCompare(b.player.web_name ?? ''))

/** Most captained player as the headline, every other captain as a strip; tap any captain for all its numbers */
const CaptainsBroadcast: React.FC<Props> = ({
  captains,
  totalTeams,
  gameweek,
  captainMultiplierTotal = 0,
  userPickMultipliers = {},
  viewerInLeague = false,
  wide = false,
}) => {
  const [open, setOpen] = React.useState<number | null>(null)
  const sorted = React.useMemo(() => sortCaptains(captains), [captains])
  if (!sorted.length) return null
  const ctx = {
    captains,
    totalTeams,
    multTotal: captainMultiplierTotalOf(captains, captainMultiplierTotal),
    userPickMultipliers,
    viewerInLeague,
  }
  const [top, ...rest] = sorted
  const topPct = captainPct(top.count, totalTeams, captains)
  const openCaptain = open != null ? sorted.find((c) => c.player.id === open) ?? null : null

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: wide ? 2.5 : 1.75 }}>
      <ButtonBase
        onClick={top.player.id > 0 ? () => setOpen(top.player.id) : undefined}
        disabled={top.player.id <= 0}
        aria-label={`${top.player.web_name}: all numbers`}
        sx={{ display: 'block', textAlign: 'left', borderRadius: '16px', color: 'inherit' }}
      >
        <Hero
          size={wide ? 'lg' : 'sm'}
          visual={<Shirt team={top.player.team ?? 0} size={wide ? 140 : 104} />}
          caption="Most captained"
          title={top.player.web_name}
          big={
            <>
              <CountUp value={topPct} decimal />
              <Box component="span" sx={{ fontSize: '0.45em' }}>%</Box>
            </>
          }
          sub={
            <>
              <CountUp value={top.count} /> of {totalTeams} managers
              {top.triple > 0 ? (
                <Box component="span" sx={{ ml: 0.75, px: 0.75, py: '1px', borderRadius: '6px', backgroundColor: FPL_PURPLE }}>
                  TC ×{top.triple}
                </Box>
              ) : null}
            </>
          }
        />
      </ButtonBase>
      <Box sx={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: wide ? 1 : 0.75 }}>
        {rest.map((c, i) => {
          const pct = captainPct(c.count, totalTeams, captains)
          const id = c.player.id
          return (
            <Strip
              key={id}
              index={i}
              lead={<Shirt team={c.player.team ?? 0} size={30} />}
              title={c.player.web_name}
              sub={c.triple > 0 ? `TC ×${c.triple}` : undefined}
              value={<CountUp value={c.count} />}
              valueSub={`${pct.toFixed(1)}%`}
              valueSubInline
              fill={topPct > 0 ? pct / topPct : 0}
              onClick={id > 0 ? () => setOpen(id) : undefined}
            />
          )
        })}
      </Box>
      <CaptainSheet
        captain={openCaptain}
        pct={openCaptain ? captainPct(openCaptain.count, totalTeams, captains) : 0}
        totalTeams={totalTeams}
        rows={openCaptain ? captainDetails(openCaptain, ctx, gameweek ?? '—').rows : []}
        onClose={() => setOpen(null)}
      />
    </Box>
  )
}

export default CaptainsBroadcast
