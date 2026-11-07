import React from 'react'
import type { LeagueTemplate, TemplatinessStats } from 'api/league'
import { formatDecimal } from 'utils/numbers'
import { colors } from 'constants/colors'
import TemplatePitchSurface from 'components/structure/TemplatePitchSurface'
import { TEMPLATE_PITCH_POS_ORDER } from 'components/structure/templatePitchLayout'

interface Props {
  template: LeagueTemplate
  templatiness: TemplatinessStats | null
  totalTeams: number
  shirtImages: Record<number, string>
  gkShirtImages: Record<number, string>
  isDarkMode?: boolean
  /** Tight layout inside export pitch column — badges outside pitch */
  embedded?: boolean
  showGwPoints?: boolean
  templateGwPoints?: number | null
  leagueAvgPoints?: number | null
}

const ExportTemplatePitch: React.FC<Props> = ({
  template,
  templatiness,
  totalTeams,
  shirtImages,
  gkShirtImages,
  isDarkMode = false,
  embedded = false,
  showGwPoints = false,
  templateGwPoints = null,
  leagueAvgPoints = null,
}) => {
  const textColor = isDarkMode ? '#fff' : '#1a1a1a'
  const pillBg = isDarkMode ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.92)'
  const pillBorder = isDarkMode ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.1)'

  const byType: Record<number, typeof template.players> = { 1: [], 2: [], 3: [], 4: [] }
  for (const row of template.players) {
    const et = Number(row.player?.element_type ?? 0)
    if (et >= 1 && et <= 4) byType[et].push(row)
  }

  const jacLeaguePct = templatiness != null ? templatiness.xi_jaccard_avg_league * 100 : null
  const showSimilarity = jacLeaguePct != null
  /** The two-row points badge is taller, so cells shrink to keep four rows inside the square pitch */
  const tight = showGwPoints
  const pillFont = tight ? '0.56rem' : '0.62rem'

  const statPill = (cnt: number, pct: number, pts: number | null) => {
    const stats = (
      <div
        style={{
          padding: tight ? '2px 7px' : '3px 8px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 4,
          lineHeight: 1.2,
          whiteSpace: 'nowrap',
        }}
      >
        <span style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: pillFont }}>{cnt}</span>
        <span style={{ width: 1, height: '0.65em', backgroundColor: 'rgba(0,0,0,0.18)' }} />
        <span style={{ fontFamily: 'PremierLeagueRegular, Arial, sans-serif', fontSize: pillFont, opacity: 0.78 }}>
          {formatDecimal(pct)}%
        </span>
      </div>
    )
    if (pts == null) {
      return (
        <div
          style={{
            marginTop: 4,
            borderRadius: 999,
            backgroundColor: pillBg,
            border: `1px solid ${pillBorder}`,
            display: 'inline-flex',
          }}
        >
          {stats}
        </div>
      )
    }
    return (
      <div
        style={{
          marginTop: 3,
          borderRadius: 6,
          overflow: 'hidden',
          backgroundColor: pillBg,
          border: `1px solid ${pillBorder}`,
          display: 'inline-flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            backgroundColor: colors.ALMOST_BLACK,
            color: '#fff',
            fontFamily: 'PremierLeagueBold, Arial, sans-serif',
            fontSize: pillFont,
            lineHeight: 1.3,
            textAlign: 'center',
            whiteSpace: 'nowrap',
          }}
        >
          {pts} {pts === 1 ? 'pt' : 'pts'}
        </div>
        {stats}
      </div>
    )
  }

  const playerCell = (row: (typeof template.players)[0], rowCount: number) => {
    const tid = row.player?.team ?? 0
    const isGk = Number(row.player?.element_type) === 1
    const shirt = isGk ? gkShirtImages[tid] ?? shirtImages[tid] : shirtImages[tid]
    const cnt = typeof row.starts_league_count === 'number' ? row.starts_league_count : 0
    const pct =
      typeof row.starts_league_pct === 'number'
        ? row.starts_league_pct
        : totalTeams > 0
          ? (cnt / totalTeams) * 100
          : 0

    return (
      <div
        key={row.player?.id ?? tid}
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          minWidth: 58,
          maxWidth: 82,
          flex: rowCount <= 3 ? '0 1 auto' : '1 1 0',
        }}
      >
        {shirt && (
          <div style={{ position: 'relative', marginBottom: tight ? 2 : 3 }}>
            <img
              src={shirt}
              alt=""
              style={{ width: tight ? 26 : 30, height: tight ? 32 : 38, objectFit: 'contain', display: 'block' }}
            />
            {row.is_captain ? (
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: -8,
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  backgroundColor: '#37003C',
                  color: '#fff',
                  fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                  fontSize: 7,
                  lineHeight: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxSizing: 'border-box',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.35)',
                }}
              >
                C
              </div>
            ) : null}
          </div>
        )}
        <span
          style={{
            fontFamily: 'PremierLeagueBold, Arial, sans-serif',
            fontSize: tight ? '0.62rem' : '0.68rem',
            lineHeight: 1.2,
            color: '#fff',
            textShadow: '0 0 1px rgba(0,0,0,0.95), 0 1px 3px rgba(0,0,0,0.85), 0 2px 8px rgba(0,0,0,0.55)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            width: '100%',
            textAlign: 'center',
          }}
        >
          {row.player?.web_name ?? '—'}
        </span>
        {statPill(
          cnt,
          pct,
          showGwPoints ? (typeof row.gw_points === 'number' ? row.gw_points : row.player?.event_points ?? 0) : null,
        )}
      </div>
    )
  }

  const rowOfCells = (rows: typeof template.players) => (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        flexWrap: 'nowrap',
        gap: 8,
        width: '100%',
        padding: '2px 0',
      }}
    >
      {rows.map((r) => playerCell(r, rows.length))}
    </div>
  )

  const overlayBadgeBg = isDarkMode ? 'rgba(0,0,0,0.72)' : 'rgba(255,255,255,0.94)'
  const overlayBadgeBorder = isDarkMode ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.12)'

  const similarityBadge = (pct: number) => (
    <div
      style={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        padding: embedded ? '3px 7px' : '4px 9px',
        borderRadius: 6,
        backgroundColor: overlayBadgeBg,
        border: `1px solid ${overlayBadgeBorder}`,
        boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
        minWidth: embedded ? 58 : 72,
      }}
    >
      <span
        style={{
          fontFamily: 'PremierLeagueBold, Arial, sans-serif',
          fontSize: embedded ? '0.38rem' : '0.42rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          opacity: 0.65,
          textAlign: 'center',
          color: isDarkMode ? '#fff' : textColor,
        }}
      >
        Similarity
      </span>
      <span
        style={{
          fontFamily: 'PremierLeagueBold, Arial, sans-serif',
          fontSize: embedded ? '0.68rem' : '0.78rem',
          color: isDarkMode ? '#fff' : textColor,
        }}
      >
        {formatDecimal(pct)}%
      </span>
    </div>
  )

  const templatePointsBadge = (points: number, average: number | null) => {
    const up = average != null && points > average
    const down = average != null && points < average
    return (
      <div
        style={{
          display: 'inline-flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          padding: embedded ? '3px 7px' : '4px 9px',
          borderRadius: 6,
          backgroundColor: overlayBadgeBg,
          border: `1px solid ${overlayBadgeBorder}`,
          boxShadow: '0 2px 10px rgba(0,0,0,0.28)',
          minWidth: embedded ? 58 : 72,
        }}
      >
        <span
          style={{
            fontFamily: 'PremierLeagueBold, Arial, sans-serif',
            fontSize: embedded ? '0.38rem' : '0.42rem',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            opacity: 0.65,
            textAlign: 'center',
            color: isDarkMode ? '#fff' : textColor,
          }}
        >
          GW Points
        </span>
        <span
          style={{
            fontFamily: 'PremierLeagueBold, Arial, sans-serif',
            fontSize: embedded ? '0.68rem' : '0.78rem',
            color: isDarkMode ? '#fff' : textColor,
          }}
        >
          {points}
          {up || down ? (
            <span style={{ color: up ? '#2e7d32' : '#B43631', marginLeft: 3 }}>{up ? '▲' : '▼'}</span>
          ) : null}
        </span>
      </div>
    )
  }

  return (
    <div style={{ width: '100%' }}>
      <h3
        style={{
          margin: '0 0 8px 0',
          fontSize: '14px',
          fontFamily: 'PremierLeagueBold, Arial, sans-serif',
          color: textColor,
          fontWeight: 500,
          lineHeight: 1.2,
        }}
      >
        League Template XI
      </h3>

      <TemplatePitchSurface borderRadius={embedded ? 1.5 : 2}>
        {(showSimilarity || (showGwPoints && templateGwPoints != null)) && (
          <div
            style={{
              position: 'absolute',
              top: embedded ? '8%' : '10%',
              right: embedded ? '7%' : '9%',
              zIndex: 3,
              pointerEvents: 'none',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
              gap: 6,
            }}
          >
            {showSimilarity ? similarityBadge(jacLeaguePct!) : null}
            {showGwPoints && templateGwPoints != null
              ? templatePointsBadge(templateGwPoints, leagueAvgPoints)
              : null}
          </div>
        )}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-evenly',
            alignItems: 'center',
            width: '100%',
            padding: tight ? '10px 16px 12px' : '16px 20px 14px',
            boxSizing: 'border-box',
          }}
        >
          {TEMPLATE_PITCH_POS_ORDER.map((et) => {
            const rows = byType[et]
            if (!rows.length) return null
            return <React.Fragment key={et}>{rowOfCells(rows)}</React.Fragment>
          })}
        </div>
      </TemplatePitchSurface>
    </div>
  )
}

export default ExportTemplatePitch
