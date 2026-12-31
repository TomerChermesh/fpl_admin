import React, { useEffect, useState } from 'react'
import { Box, Paper, Skeleton, Typography, useTheme } from '@mui/material'
import { keyframes } from '@emotion/react'
import { colors } from 'constants/colors'
import { radius } from 'constants/theme'
import { columnSx, mainGridSx } from 'constants/layout'
import type { AnyTab } from 'components/structure/MobileTabBar'

/* ── animations ─────────────────────────────────────────────── */
const fadePhrase = keyframes`
  0%   { opacity: 0; transform: translateY(8px); }
  15%  { opacity: 1; transform: translateY(0); }
  80%  { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-8px); }
`
const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`

const PHRASES = [
  'Pulling the picks…',
  'Decoding your rivals…',
  'Running the numbers…',
  'Who dared triple cap?',
  'Mapping the captains…',
  'Exposing the differentials…',
]

const DARK = colors.ALMOST_BLACK
const tileRadius = `${radius.tile}px`

/* ── cycling phrase ─────────────────────────────────────────── */
const CyclingText: React.FC<{ color: string }> = ({ color }) => {
  const [idx, setIdx] = useState(0)
  const [key, setKey] = useState(0)

  useEffect(() => {
    const id = setInterval(() => {
      setIdx(i => (i + 1) % PHRASES.length)
      setKey(k => k + 1)
    }, 2000)
    return () => clearInterval(id)
  }, [])

  return (
    <Box sx={{ height: 24, display: 'flex', alignItems: 'center' }}>
      <Typography
        key={key}
        sx={{
          fontFamily: 'PremierLeagueBold',
          color,
          fontSize: '0.9rem',
          animation: `${fadePhrase} 2s ease forwards`
        }}>
        {PHRASES[idx]}
      </Typography>
    </Box>
  )
}

/* ── loading skeleton (mirrors the results layout) ──────────── */
const CardSkeleton: React.FC<{ header?: React.ReactNode; children: React.ReactNode }> = ({ header, children }) => (
  <Paper sx={{ p: { xs: 2, sm: 2.5 } }}>
    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 2 }}>
      {header ?? <Skeleton variant='rounded' width={120} height={22} sx={{ borderRadius: tileRadius }} />}
      <Skeleton variant='circular' width={28} height={28} />
    </Box>
    {children}
  </Paper>
)

const ResultsSkeleton: React.FC<{ phraseColor: string }> = ({ phraseColor }) => (
  <Box sx={{ ...mainGridSx, animation: `${fadeIn} 0.35s ease both` }} aria-busy='true' aria-live='polite'>
    <Box sx={columnSx}>
      <CardSkeleton header={<CyclingText color={phraseColor} />}>
        <Skeleton variant='rounded' height={28} sx={{ mb: 1.5, borderRadius: tileRadius }} />
        {Array.from({ length: 8 }, (_, i) => (
          <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
            <Skeleton variant='circular' width={28} height={28} sx={{ flexShrink: 0 }} />
            <Skeleton variant='text' sx={{ flex: 1, fontSize: '0.9rem' }} />
            <Skeleton variant='text' width={56} sx={{ fontSize: '0.9rem' }} />
          </Box>
        ))}
      </CardSkeleton>
      <CardSkeleton>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1.5 }}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} variant='rounded' height={64} sx={{ borderRadius: tileRadius }} />
          ))}
        </Box>
      </CardSkeleton>
    </Box>
    <Box sx={columnSx}>
      <CardSkeleton>
        <Skeleton variant='rounded' height={12} sx={{ mb: 1.2, borderRadius: tileRadius }} />
        <Skeleton variant='rounded' height={12} sx={{ mb: 1.5, borderRadius: tileRadius }} />
        <Skeleton variant='rounded' height={44} sx={{ borderRadius: tileRadius }} />
      </CardSkeleton>
      <CardSkeleton>
        <Skeleton variant='rounded' sx={{ width: '100%', height: 'auto', aspectRatio: '3 / 4', borderRadius: tileRadius }} />
      </CardSkeleton>
    </Box>
  </Box>
)

/* ── phone: skeleton of the open tab only ───────────────────── */
const MobileTabSkeleton: React.FC<{ tab: AnyTab; phraseColor: string }> = ({ tab, phraseColor }) => {
  const rows = (count: number) =>
    Array.from({ length: count }, (_, i) => (
      <Box key={i} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
        <Skeleton variant='circular' width={24} height={24} sx={{ flexShrink: 0 }} />
        <Skeleton variant='text' sx={{ flex: 1, fontSize: '0.9rem' }} />
        <Skeleton variant='text' width={36} sx={{ fontSize: '0.9rem' }} />
        <Skeleton variant='text' width={48} sx={{ fontSize: '0.9rem' }} />
      </Box>
    ))

  const body = {
    captains: (
      <>
        <Skeleton variant='rounded' height={28} sx={{ mb: 1, borderRadius: tileRadius }} />
        {rows(8)}
      </>
    ),
    chips: (
      <>
        <Skeleton variant='rounded' height={28} sx={{ mb: 1, borderRadius: tileRadius }} />
        {rows(4)}
      </>
    ),
    transfers: (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} variant='rounded' height={60} sx={{ borderRadius: tileRadius }} />
        ))}
      </Box>
    ),
    template: (
      <Skeleton
        variant='rounded'
        sx={{ width: '100%', height: 'auto', aspectRatio: '1 / 1', minHeight: 'calc(100dvh - 330px - env(safe-area-inset-top))', borderRadius: tileRadius }}
      />
    ),
    scores: (
      <>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5, mb: 2 }}>
          <Skeleton variant='rounded' height={40} sx={{ borderRadius: tileRadius }} />
          <Skeleton variant='rounded' height={40} sx={{ borderRadius: tileRadius }} />
        </Box>
        <Skeleton variant='rounded' height={70} sx={{ mb: 2, borderRadius: tileRadius }} />
        <Skeleton variant='rounded' height={160} sx={{ borderRadius: tileRadius }} />
      </>
    ),
    awards: (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant='rounded' height={60} sx={{ borderRadius: tileRadius }} />
        ))}
      </Box>
    ),
    interest: (
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant='rounded' height={128} sx={{ borderRadius: tileRadius }} />
        ))}
      </Box>
    ),
  }[tab]

  return (
    <Box sx={{ animation: `${fadeIn} 0.3s ease both` }} aria-busy='true' aria-live='polite'>
      <CardSkeleton header={<CyclingText color={phraseColor} />}>{body}</CardSkeleton>
    </Box>
  )
}

/* ── main overlay ───────────────────────────────────────────── */
interface Props {
  loading: boolean
  hasData: boolean
  error: string
  /** Phone report: while loading, show the skeleton of this tab only */
  mobileTab?: AnyTab
}

const RightPanelOverlay: React.FC<Props> = ({ loading, hasData, error, mobileTab }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const textPrimary = isDark ? '#cceef0' : DARK
  const textMuted   = isDark ? '#6dbfc4' : '#004d56'

  if (!loading && hasData && !error) return null

  if (loading) {
    return mobileTab ? (
      <MobileTabSkeleton tab={mobileTab} phraseColor={textPrimary} />
    ) : (
      <ResultsSkeleton phraseColor={textPrimary} />
    )
  }

  return (
    <Paper
      sx={{
        width: '100%',
        minHeight: { xs: 280, sm: 400 },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 3,
        py: 6,
        animation: `${fadeIn} 0.35s ease both`,
      }}
    >
      {error ? (
        <Box sx={{ textAlign: 'center' }}>
          <Typography sx={{ fontSize: '2rem', mb: 1 }}>⚠️</Typography>
          <Typography
            color='error'
            sx={{
              fontFamily: 'PremierLeagueBold',
              fontSize: '0.9rem'
            }}>
            {error}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ opacity: 0.18, fontSize: '3.5rem', lineHeight: 1, userSelect: 'none' }}>⚽</Box>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueBold',
              color: textPrimary,
              fontSize: '1.1rem'
            }}>
            No report yet
          </Typography>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueRegular',
              color: textMuted,
              fontSize: '0.9rem',
              maxWidth: 320
            }}>
            Pick a league and a gameweek, then select Get insights.
          </Typography>
        </Box>
      )}
    </Paper>
  )
}

export default RightPanelOverlay
