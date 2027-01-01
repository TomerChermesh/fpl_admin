import * as React from 'react'
import { Box, Typography } from '@mui/material'
import type { Chip, ChipType } from 'types/fpl/chips'
import { CHIP_ICON, CHIP_LABEL } from 'types/fpl/chips'
import CountUp from 'components/structure/CountUp'
import { captionSx, textShadow } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { fillSx, riseSx } from 'components/broadcast/motion'

const ORDER: ChipType[] = ['freehit', 'bboost', '3xc', 'wildcard']
// Dark liquids so the light chip icons always stand out against them
const FILL: Record<ChipType, string> = { freehit: '#123f7a', bboost: '#0e4d56', '3xc': '#37003C', wildcard: '#5b1f58' }
const HEX = 'M13 2.5l9 5.2v10.6l-9 5.2-9-5.2V7.7z'

interface Props {
  chips: Chip[]
  totalTeams: number
  wide?: boolean
}

/** How many managers played a chip, then one hexagon per chip that fills with how often it was played */
const ChipsBroadcast: React.FC<Props> = ({ chips, totalTeams, wide = false }) => {
  const still = useBroadcastStatic()
  const count = (t: ChipType) => chips.find((c) => c.chip === t)?.count ?? 0
  const played = ORDER.reduce((a, t) => a + count(t), 0)
  const most = Math.max(1, ...ORDER.map(count))
  const size = wide ? 92 : 96

  return (
    <Box sx={{ color: '#fff' }}>
      <Box sx={{ textShadow, mb: 2 }}>
        <Typography sx={captionSx}>Chips played</Typography>
        <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: wide ? '4rem' : '3.4rem', lineHeight: 1 }}>
          <CountUp value={played} />
          <Box component="span" sx={{ fontSize: '0.38em', opacity: 0.85 }}> of {totalTeams} managers</Box>
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: `repeat(${wide ? 4 : 2}, minmax(0, 1fr))`, gap: wide ? 1.5 : 2 }}>
        {ORDER.map((t, i) => {
          const n = count(t)
          const level = n / most
          const clip = `chip-hex-${t}`
          return (
            <Box key={t} sx={{ textAlign: 'center', opacity: n ? 1 : 0.55, ...riseSx(250 + i * 150, still) }}>
              <Box component="svg" viewBox="0 0 26 26" sx={{ width: size, height: size, filter: 'drop-shadow(0 8px 14px rgba(0,40,46,.35))' }}>
                <defs>
                  <clipPath id={clip}>
                    <path d={HEX} />
                  </clipPath>
                </defs>
                <path d={HEX} fill="rgba(0,40,46,0.45)" />
                {/* The liquid: how often this chip was played, against the most played one */}
                <g clipPath={`url(#${clip})`}>
                  <Box
                    component="rect"
                    x="0"
                    y={26 - 21 * level}
                    width="26"
                    height="26"
                    fill={FILL[t]}
                    sx={{ transformBox: 'fill-box', ...fillSx(450 + i * 150, still) }}
                  />
                </g>
                <path d={HEX} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.7" />
                {/* A dark disc under the icon keeps it readable whatever the liquid level */}
                <circle cx="13" cy="13" r="7.2" fill="rgba(0,30,36,0.55)" stroke="rgba(255,255,255,0.35)" strokeWidth="0.4" />
                <image href={CHIP_ICON[t]} x="7.5" y="7.5" width="11" height="11" />
              </Box>
              <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '1.75rem', lineHeight: 1, textShadow }}>
                <CountUp value={n} />
              </Typography>
              <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.8rem', opacity: 0.9 }}>{CHIP_LABEL[t]}</Typography>
              <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.72rem', opacity: 0.75 }}>
                {totalTeams ? `${((n / totalTeams) * 100).toFixed(1)}%` : ''}
              </Typography>
            </Box>
          )
        })}
      </Box>
    </Box>
  )
}

export default ChipsBroadcast
