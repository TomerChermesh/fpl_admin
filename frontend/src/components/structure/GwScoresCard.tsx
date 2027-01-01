import React from 'react'
import { Box, Typography } from '@mui/material'
import { keyframes } from '@mui/material/styles'
import type { GwSummary } from 'api/league'
import SectionCard from 'components/structure/SectionCard'
import CountUp from 'components/structure/CountUp'
import Strip from 'components/broadcast/Strip'
import { AMBER, DOWN, GLASS, UP, captionSx, textShadow } from 'components/broadcast/tokens'
import { Podium } from 'components/structure/GwPodium'
import { smallLabelSx } from 'constants/theme'
import { formatDecimal } from 'utils/numbers'
import { labelShift, scoreBuckets } from 'utils/scoreStrip'

interface Props {
  gameweek: string
  summary: GwSummary
  /** Phone Scores tab: the league's scores and the top three as separate cards */
  split?: boolean
}

const BAR_H = 92

const markerLabelSx = { ...smallLabelSx, whiteSpace: 'nowrap', lineHeight: 1, color: '#fff' } as const

const grow = keyframes`from { transform: scaleY(0); } to { transform: scaleY(1); }`
const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`
const motion = (name: unknown, delay: number, duration = 0.45) => ({
  '@media (prefers-reduced-motion: no-preference)': {
    animation: `${name} ${duration}s cubic-bezier(.2,.8,.2,1) ${delay}ms both`,
  },
})

const GwScoresCard: React.FC<Props> = ({ gameweek, summary, split = false }) => {
  const scores = summary.scores ?? []
  const leader = summary.leaders[0]

  // Hero: the league average runs up; lowest and highest as two strips with their teams
  const hero = (
    <>
      <Box sx={{ textAlign: 'center', color: '#fff', textShadow }}>
        <Typography sx={captionSx}>League average</Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '3.6rem', lineHeight: 1, my: 0.25 }}>
          <CountUp value={summary.avg} decimal durationMs={1100} />
        </Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', opacity: 0.9 }}>
          Median {formatDecimal(summary.median)} · {scores.length || '—'} teams
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1, mt: 2 }}>
        <Strip label="Lowest" labelColor={DOWN} title={summary.worst_team?.entry_name ?? '—'} value={<CountUp value={summary.worst} />} valueColor={DOWN} index={0} />
        <Strip label="Highest" labelColor={UP} title={leader?.entry_name ?? '—'} value={<CountUp value={summary.best} />} valueColor={UP} index={1} />
      </Box>
    </>
  )

  // Teams per 10-point band as TV-style bars, with the league average marked across them
  const buckets = scoreBuckets(scores)
  const most = Math.max(1, ...buckets.map((x) => x.count))
  const lo = buckets[0]?.from ?? 0
  const span = buckets.length * 10 || 1
  const avgX = Math.min(1, Math.max(0, (summary.avg - lo) / span))
  const bandTone = (i: number) => {
    const t = buckets.length > 1 ? i / (buckets.length - 1) : 0.5
    return t < 0.34 ? DOWN : t < 0.67 ? AMBER : UP
  }
  const spread =
    buckets.length > 1 ? (
      <Box sx={{ mt: 1.5, px: 1.75, pt: 1.25, pb: 1, borderRadius: '14px', background: GLASS, color: '#fff' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Typography sx={captionSx}>Every team's score</Typography>
          <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.72rem', opacity: 0.75 }}>teams per 10 pts</Typography>
        </Box>
        <Box sx={{ position: 'relative', mt: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: BAR_H }}>
            {buckets.map((x, i) => (
              <Box key={x.from} sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                {x.count ? (
                  <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.75rem', lineHeight: 1, mb: 0.5, ...motion(fade, 350 + i * 70) }}>
                    {x.count}
                  </Typography>
                ) : null}
                <Box
                  sx={{
                    width: '100%',
                    height: x.count ? `${(x.count / most) * (BAR_H - 18)}px` : 3,
                    borderRadius: '6px 6px 2px 2px',
                    backgroundColor: x.count ? bandTone(i) : 'rgba(255,255,255,0.18)',
                    transformOrigin: 'bottom',
                    ...motion(grow, 150 + i * 70, 0.5),
                  }}
                />
              </Box>
            ))}
          </Box>
          <Box
            aria-hidden
            sx={{ position: 'absolute', left: `${avgX * 100}%`, top: -8, bottom: 0, borderLeft: '2px dashed #fff', opacity: 0.85, ...motion(fade, 900) }}
          />
          <Typography
            sx={{ ...markerLabelSx, position: 'absolute', left: `${avgX * 100}%`, top: -22, transform: `translateX(${labelShift(avgX)})`, ...motion(fade, 900) }}
          >
            Avg {formatDecimal(summary.avg)}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: '6px', mt: 0.5, borderTop: '1px solid rgba(255,255,255,0.35)', pt: 0.5 }}>
          {buckets.map((x) => (
            <Typography key={x.from} sx={{ flex: 1, minWidth: 0, textAlign: 'center', fontFamily: 'PremierLeagueBold', fontSize: '0.66rem', opacity: 0.8 }}>
              {x.from}
            </Typography>
          ))}
        </Box>
      </Box>
    ) : null

  const podium = summary.leaders.length ? <Podium leaders={summary.leaders} /> : null

  if (split) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <SectionCard title={`GW ${gameweek} Scores`}>
          {hero}
          {spread}
        </SectionCard>
        {podium ? <SectionCard title="Top three">{podium}</SectionCard> : null}
      </Box>
    )
  }

  return (
    <SectionCard title={`GW ${gameweek} Scores`}>
      {hero}
      {spread}
      {podium ? (
        <Box sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Typography sx={{ ...captionSx, mb: 1 }}>Top three this gameweek</Typography>
          {podium}
        </Box>
      ) : null}
    </SectionCard>
  )
}

export default GwScoresCard
