import * as React from 'react'
import { Box, Typography } from '@mui/material'
import type { LeagueTemplate, TemplatinessStats } from 'api/league'
import Shirt from 'components/broadcast/Shirt'
import SectionCard from 'components/structure/SectionCard'
import CountUp from 'components/structure/CountUp'
import { FPL_PURPLE, GLASS, SOLID, UP, DOWN, captionSx, textShadow } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { riseSx } from 'components/broadcast/motion'
import { formatDecimal } from 'utils/numbers'

interface Props {
  template: LeagueTemplate | null
  templatiness: TemplatinessStats | null
  totalTeams: number
  showGwPoints?: boolean
  templateGwPoints?: number | null
  leagueAvgPoints?: number | null
  wide?: boolean
}

/** The league's most-started XI (the section wraps it with the similarity beside its title), laid out by position straight on the pitch background — no drawn pitch */
const TemplateBroadcast: React.FC<Props> = ({
  template,
  templatiness,
  totalTeams,
  showGwPoints = false,
  templateGwPoints = null,
  leagueAvgPoints = null,
  wide = false,
}) => {
  const still = useBroadcastStatic()
  if (!template?.players?.length) return null
  const rows: Record<number, typeof template.players> = { 1: [], 2: [], 3: [], 4: [] }
  for (const r of template.players) {
    const et = Number(r.player?.element_type ?? 0)
    if (et >= 1 && et <= 4) rows[et].push(r)
  }
  const shirt = wide ? 56 : showGwPoints ? 48 : 52
  let k = 0

  return (
    // The XI on a glass pitch: faint markings give the shirts a place to stand
    <Box
      sx={{
        color: '#fff',
        position: 'relative',
        overflow: 'hidden',
        borderRadius: '18px',
        background: GLASS,
        border: '1px solid rgba(255,255,255,0.14)',
        // Keep everything clear of the pitch's outer line
        px: wide ? 2 : 1.25,
        pt: wide ? 2.25 : 1.75,
        pb: wide ? 1.25 : 0.75,
      }}
    >
      <PitchLines />
      {showGwPoints && templateGwPoints != null ? (
      // On the right under the similarity, beside the goalkeeper, so the XI keeps the whole screen
      <Box sx={{ position: 'absolute', top: wide ? 26 : 20, right: wide ? 32 : 26, zIndex: 1, maxWidth: '34%', textAlign: 'right', textShadow }}>
          <Box>
            <Typography sx={{ ...captionSx, fontSize: '0.64rem' }}>Template XI pts</Typography>
            <Typography
              sx={{
                fontFamily: 'PremierLeagueHeavy',
                fontSize: wide ? '3rem' : '2.3rem',
                lineHeight: 1,
                color: leagueAvgPoints != null && templateGwPoints < leagueAvgPoints ? DOWN : UP,
              }}
            >
              <CountUp value={templateGwPoints} />
              {leagueAvgPoints != null ? (
                <Box component="span" sx={{ display: 'block', fontFamily: 'PremierLeagueBold', fontSize: '0.78rem', color: '#fff', opacity: 0.85, mt: 0.25 }}>
                  vs avg {formatDecimal(leagueAvgPoints)}
                </Box>
              ) : null}
            </Typography>
          </Box>
      </Box>
      ) : null}
      {[1, 2, 3, 4].map((et) => (
        <Box key={et} sx={{ position: 'relative', display: 'flex', justifyContent: 'space-evenly', mb: wide ? 1.25 : 1 }}>
          {rows[et].map((r) => {
            const cnt = r.starts_league_count ?? 0
            const pct = typeof r.starts_league_pct === 'number' ? r.starts_league_pct : totalTeams ? (cnt / totalTeams) * 100 : 0
            const pts = typeof r.gw_points === 'number' ? r.gw_points : r.player?.event_points ?? 0
            const delay = 200 + k++ * 60
            return (
              <Box
                key={r.player?.id}
                className="template-player"
                sx={{ flex: '0 1 25%', maxWidth: wide ? 124 : 'none', minWidth: 0, px: 0.25, textAlign: 'center', ...riseSx(delay, still) }}
              >
                <Box sx={{ position: 'relative', display: 'inline-block', filter: 'drop-shadow(0 6px 10px rgba(0,40,46,.35))' }}>
                  <Shirt team={r.player?.team ?? 0} size={shirt} goalkeeper={et === 1} />
                  {r.is_captain ? (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: -2,
                        left: -6,
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        backgroundColor: FPL_PURPLE,
                        border: '2px solid #fff',
                        fontFamily: 'PremierLeagueBold',
                        fontSize: '0.6rem',
                        lineHeight: '14px',
                      }}
                    >
                      C
                    </Box>
                  ) : null}
                </Box>
                <Typography
                  sx={{
                    fontFamily: 'PremierLeagueBold',
                    fontSize: wide ? '0.85rem' : '0.78rem',
                    lineHeight: 1.2,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textShadow,
                  }}
                >
                  {r.player?.web_name}
                </Typography>
                {/* Points tab and ownership pill joined into one label, no gap between them */}
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mt: showGwPoints ? 0.25 : 0.4 }}>
                  {showGwPoints ? (
                    <Box sx={{ px: 1, lineHeight: 1.45, borderRadius: '6px 6px 0 0', backgroundColor: SOLID, fontFamily: 'PremierLeagueBold', fontSize: '0.7rem' }}>
                      {pts} {pts === 1 ? 'pt' : 'pts'}
                    </Box>
                  ) : null}
                  <Box
                    sx={{
                      px: 0.7,
                      py: '1px',
                      lineHeight: 1.45,
                      borderRadius: showGwPoints ? '7px' : '8px',
                      backgroundColor: GLASS,
                      fontSize: '0.64rem',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Box component="b" sx={{ fontFamily: 'PremierLeagueBold' }}>
                      {cnt}
                    </Box>
                    <Box component="span" sx={{ opacity: 0.78 }}> | {formatDecimal(pct)}%</Box>
                  </Box>
                </Box>
              </Box>
            )
          })}
        </Box>
      ))}
    </Box>
  )
}

/** Half a pitch, goal at the top (the goalkeeper's row), drawn in faint white */
const PitchLines: React.FC = () => (
  <Box
    component="svg"
    aria-hidden
    viewBox="0 0 100 130"
    preserveAspectRatio="none"
    sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
  >
    <g fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="1.5" vectorEffect="non-scaling-stroke">
      <rect x="4" y="3" width="92" height="124" rx="1.5" vectorEffect="non-scaling-stroke" />
      <rect x="22" y="3" width="56" height="22" vectorEffect="non-scaling-stroke" />
      <rect x="36" y="3" width="28" height="8" vectorEffect="non-scaling-stroke" />
      <path d="M38 25 Q50 33 62 25" vectorEffect="non-scaling-stroke" />
      <line x1="4" y1="127" x2="96" y2="127" vectorEffect="non-scaling-stroke" />
      <path d="M36 127 Q50 110 64 127" vectorEffect="non-scaling-stroke" />
    </g>
  </Box>
)

/** Similarity as a compact headline, placed on the section's title row */
const Similarity: React.FC<{ templatiness: TemplatinessStats | null; wide?: boolean }> = ({ templatiness, wide = false }) =>
  templatiness != null ? (
    <Box sx={{ textAlign: 'right', color: '#fff', textShadow }}>
      <Typography sx={{ ...captionSx, fontSize: '0.66rem' }}>Similarity</Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: wide ? '2.4rem' : '2rem', lineHeight: 1 }}>
        <CountUp value={templatiness.xi_jaccard_avg_league * 100} decimal />
        <Box component="span" sx={{ fontSize: '0.45em' }}>%</Box>
      </Typography>
    </Box>
  ) : null

/** The template section: title tag, similarity on the right of it, the XI below */
const TemplateSection: React.FC<Props & { title?: string }> = ({ title = 'League Template XI', ...props }) => (
  <SectionCard title={title} action={<Similarity templatiness={props.templatiness} wide={props.wide} />}>
    <TemplateBroadcast {...props} />
  </SectionCard>
)

export default TemplateSection
