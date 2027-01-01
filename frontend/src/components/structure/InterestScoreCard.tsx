import React from 'react'
import { Box, Typography, Skeleton } from '@mui/material'
import type { InterestScore } from 'api/league'
import { VERDICT_CONFIG } from 'constants/interest'
import { CaptainIcon, ChipIcon, DifferentialIcon, TransferIcon } from 'components/structure/AppIcons'
import SectionCard from 'components/structure/SectionCard'
import Strip from 'components/broadcast/Strip'
import CountUp from 'components/structure/CountUp'
import { GLASS, captionSx, textShadow } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { riseSx, swingSx } from 'components/broadcast/motion'

interface Props {
  interest: InterestScore | null
  loading?: boolean
  /** Desktop and export: bigger headline, metrics in two columns */
  wide?: boolean
  /** Phone: the written summary as its own section */
  splitSummary?: boolean
}

/** Verdict colours brightened for white-on-teal */
const ON_PITCH: Record<string, string> = { boring: '#d9e4e5', ok: '#ffd27a', interesting: '#a6f0f2', spicy: '#ffb08f' }

const InterestScoreCard: React.FC<Props> = ({ interest, loading, wide = false, splitSummary = false }) => {
  const still = useBroadcastStatic()
  if (loading) {
    return (
      <SectionCard title="Interest Score">
        <Skeleton variant="rounded" height={90} sx={{ mb: 1.5, borderRadius: '14px' }} />
        <Skeleton variant="rounded" height={44} sx={{ mb: 1, borderRadius: '14px' }} />
        <Skeleton variant="rounded" height={44} sx={{ borderRadius: '14px' }} />
      </SectionCard>
    )
  }

  if (!interest) {
    return (
      <SectionCard title="Interest Score">
        <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', color: '#fff', opacity: 0.85 }}>
          No interest score yet. Hit Calculate again to refresh (cached results may be outdated).
        </Typography>
      </SectionCard>
    )
  }

  const cfg = VERDICT_CONFIG[interest.verdict] ?? VERDICT_CONFIG.ok
  const tone = ON_PITCH[interest.verdict] ?? '#fff'
  const metrics = [
    { label: 'Captain diversity', value: interest.captain_diversity, icon: CaptainIcon },
    { label: 'Differentials', value: interest.differentials_captains, icon: DifferentialIcon },
    { label: 'Chip activity', value: interest.chips_usability, icon: ChipIcon },
    { label: 'Transfer activity', value: interest.transfer_activity ?? 0, icon: TransferIcon },
  ]

  const summary = (
    <Box sx={{ borderRadius: '14px', background: GLASS, color: '#fff', px: 1.75, py: 1.25, borderLeft: `3px solid ${tone}` }}>
      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.88rem', lineHeight: 1.55 }}>{interest.summary}</Typography>
      {interest.summary_source === 'ai' ? (
        <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.68rem', opacity: 0.65, mt: 0.75, textAlign: 'right' }}>
          Written by ChatGPT
        </Typography>
      ) : null}
    </Box>
  )

  const body = (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: wide ? 2 : 1.5 }}>
      {/* Verdict on the left, the score itself on the right */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: wide ? 2.25 : 1.5, color: '#fff' }}>
        <Box
          sx={{
            flexShrink: 0,
            width: wide ? 96 : 76,
            height: wide ? 96 : 76,
            borderRadius: '50%',
            background: GLASS,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: tone,
            filter: 'drop-shadow(0 10px 18px rgba(0,40,46,.35))',
            ...swingSx(80, still),
          }}
        >
          <cfg.Icon size={wide ? 52 : 42} />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, textShadow, ...riseSx(180, still) }}>
          <Typography sx={captionSx}>Verdict</Typography>
          <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: wide ? '2.1rem' : '1.6rem', lineHeight: 1.05 }}>{cfg.label}</Typography>
          <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.78rem', opacity: 0.85, mt: 0.25, lineHeight: 1.3 }}>
            How eventful the gameweek is, out of 100
          </Typography>
        </Box>
        <Typography sx={{ flexShrink: 0, fontFamily: 'PremierLeagueHeavy', fontSize: wide ? '4.6rem' : '4rem', lineHeight: 0.95, color: tone, textShadow }}>
          <CountUp value={interest.total_interest_score} />
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: wide ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr)', gap: 0.75 }}>
        {metrics.map((m, i) => (
          <Strip
            key={m.label}
            index={i}
            lead={
              <Box sx={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#a6f0f2' }}>
                <m.icon size={26} cut="#0b3a40" />
              </Box>
            }
            title={m.label}
            value={<CountUp value={Math.round(m.value * 10)} />}
            fill={m.value / 10}
          />
        ))}
      </Box>
      {!splitSummary ? summary : null}
    </Box>
  )

  if (splitSummary) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <SectionCard title="Interest Score">{body}</SectionCard>
        <SectionCard title="Summary">{summary}</SectionCard>
      </Box>
    )
  }
  return <SectionCard title="Interest Score">{body}</SectionCard>
}

export default InterestScoreCard
