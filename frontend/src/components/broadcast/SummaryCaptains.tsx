import * as React from 'react'
import { Box } from '@mui/material'
import type { Captain } from 'types/fpl/elements'
import Hero from 'components/broadcast/Hero'
import Strip from 'components/broadcast/Strip'
import Shirt from 'components/broadcast/Shirt'
import CountUp from 'components/structure/CountUp'
import { GLASS_RED, UP, pointsTone } from 'components/broadcast/tokens'
import { captainPct } from 'utils/leagueTeamCount'

interface Props {
  captains: Captain[]
  totalTeams: number
  wide?: boolean
}

/** Finished gameweek: the best armband as the headline, then every captain with his points; the crowd's pick in red */
const SummaryCaptainsBroadcast: React.FC<Props> = ({ captains, totalTeams, wide = false }) => {
  const pts = (c: Captain) => c.player.event_points ?? 0
  const byPoints = [...captains].sort((a, b) => pts(b) - pts(a) || b.count - a.count)
  if (!byPoints.length) return null
  const bestPts = pts(byPoints[0])
  const best = byPoints.filter((c) => pts(c) === bestPts)
  const crowd = [...captains].sort((a, b) => b.count - a.count)[0]
  const rest = byPoints.filter((c) => !best.includes(c))
  const names = best.map((c) => c.player.web_name)
  const title = names.length > 2 ? `${names.slice(0, 2).join(', ')} +${names.length - 2}` : names.join(' & ')

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: wide ? 2.5 : 1.75 }}>
      <Hero
        size={wide ? 'lg' : 'sm'}
        visual={
          <Box sx={{ display: 'flex' }}>
            {best.slice(0, 2).map((c, i) => (
              <Box key={c.player.id} sx={{ ml: i ? (wide ? -4 : -3.5) : 0, transform: `rotate(${i ? 8 : best.length > 1 ? -8 : 0}deg)` }}>
                <Shirt team={c.player.team ?? 0} size={wide ? 120 : best.length > 1 ? 84 : 100} />
              </Box>
            ))}
          </Box>
        }
        caption="Best armband"
        title={title}
        big={
          <>
            <CountUp value={bestPts} />
            <Box component="span" sx={{ fontSize: '0.4em' }}> pts</Box>
          </>
        }
        bigColor={UP}
        sub={`${best.reduce((a, c) => a + c.count, 0)} of ${totalTeams} managers had it`}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: wide ? 1 : 0.75 }}>
        {rest.map((c, i) => {
          const isCrowd = c === crowd && c.count > 1
          const share = captainPct(c.count, totalTeams, captains)
          return (
            <Strip
              key={c.player.id}
              index={i}
              lead={<Shirt team={c.player.team ?? 0} size={30} />}
              title={c.player.web_name}
              sub={`${c.count} manager${c.count === 1 ? '' : 's'}${isCrowd ? ` · ${share.toFixed(0)}% · the crowd's pick` : ''}`}
              value={<CountUp value={pts(c)} />}
              valueColor={pointsTone(pts(c))}
              valueSubInline
              valueSub="pts"
              background={isCrowd ? GLASS_RED : undefined}
            />
          )
        })}
      </Box>
    </Box>
  )
}

export default SummaryCaptainsBroadcast
