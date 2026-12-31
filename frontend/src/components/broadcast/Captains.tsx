import * as React from 'react'
import { Box, Typography } from '@mui/material'
import type { Captain } from 'types/fpl/elements'
import Hero from 'components/broadcast/Hero'
import Strip from 'components/broadcast/Strip'
import Shirt from 'components/broadcast/Shirt'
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

/** Most captained player as the headline, every other captain as a strip; tap a strip for its numbers */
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

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: wide ? 2.5 : 1.75 }}>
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
      <Box sx={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: wide ? 1 : 0.75 }}>
        {rest.map((c, i) => {
          const pct = captainPct(c.count, totalTeams, captains)
          const id = c.player.id
          const isOpen = open === id
          const details = isOpen ? captainDetails(c, ctx, gameweek ?? '—') : null
          return (
            <Strip
              key={id}
              index={i}
              lead={<Shirt team={c.player.team ?? 0} size={30} />}
              title={c.player.web_name}
              sub={c.triple > 0 ? `TC ×${c.triple}` : undefined}
              value={<CountUp value={c.count} />}
              valueSub={`${pct.toFixed(1)}%`}
              fill={topPct > 0 ? pct / topPct : 0}
              onClick={id > 0 ? () => setOpen(isOpen ? null : id) : undefined}
              expanded={isOpen}
            >
              {details ? (
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, pt: 0.5 }}>
                  {details.rows.map((r) => (
                    <Box key={r.label}>
                      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.7rem', opacity: 0.75 }}>{r.label}</Typography>
                      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem' }}>{r.value}</Typography>
                    </Box>
                  ))}
                </Box>
              ) : null}
            </Strip>
          )
        })}
      </Box>
    </Box>
  )
}

export default CaptainsBroadcast
