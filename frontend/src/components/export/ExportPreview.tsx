import React from 'react'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import { CHIP_LABEL, CHIP_ICON } from 'types/fpl/chips'
import type { InterestScore } from 'api/league'
import { VERDICT_CONFIG } from 'constants/interest'
import { getScoreColor } from 'utils/scoreColor'
import { formatDecimal } from 'utils/numbers'
import RIcon from 'components/structure/RIcon'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { colors } from 'constants/colors'

interface ExportPreviewProps {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  totalTeams: number
  isDarkMode?: boolean
  shirtImages?: Record<number, string>
  interest?: InterestScore | null
}

// ── Export gauge — same proportions as the main card ─────────────────────────
const ExportGauge: React.FC<{ score: number; color: string }> = ({ score, color }) => {
  const VW = 300, cy = 108, r = 94, sw = 11
  const circ = Math.PI * r
  const dash = Math.min(1, score / 100) * circ
  const cx = VW / 2
  return (
    <svg width="100%" viewBox={`0 0 ${VW} ${cy}`} preserveAspectRatio="xMidYMid meet" style={{ display: 'block' }}>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke="rgba(128,128,128,0.18)" strokeWidth={sw} strokeLinecap="round" />
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeDasharray={`${dash} ${circ * 2}`} />
    </svg>
  )
}

const ExportPreview: React.FC<ExportPreviewProps> = ({
  leagueName,
  gameweek,
  captains,
  chips,
  totalTeams,
  isDarkMode = false,
  shirtImages = {},
  interest
}) => {
  const sortedCaptains = [...captains].sort((a, b) => b.count - a.count)
  const sortedChips    = [...chips].sort((a, b) => b.count - a.count)

  const bgColor       = isDarkMode ? colors.RICH_BLACK  : colors.MOONSTONE
  const textColor     = isDarkMode ? colors.WHITE       : colors.ALMOST_BLACK
  const paperBg       = isDarkMode ? colors.ALMOST_BLACK : colors.WHITE
  const borderColor   = isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(224,224,224,1)'
  const paperShadow   = '0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px rgba(0,0,0,0.14),0px 1px 3px rgba(0,0,0,0.12)'

  const thStyle = (extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '8px 12px',
    textAlign: 'left',
    fontFamily: 'PremierLeagueBold, Arial, sans-serif',
    fontSize: '0.85rem',
    color: textColor,
    fontWeight: 600,
    borderBottom: `1px solid ${borderColor}`,
    ...extra,
  })

  const tdStyle = (bold = false, extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '7px 12px',
    borderBottom: `1px solid ${borderColor}`,
    fontFamily: bold ? 'PremierLeagueBold, Arial, sans-serif' : 'PremierLeagueRegular, Arial, sans-serif',
    fontSize: '0.85rem',
    color: textColor,
    ...extra,
  })

  const sectionTitle = (text: string) => (
    <h3 style={{ margin: '0 0 12px 0', fontSize: '15px', fontFamily: 'PremierLeagueBold, Arial, sans-serif', color: textColor, fontWeight: 500 }}>
      {text}
    </h3>
  )

  // ── Interest score block ──
  const interestBlock = interest ? (() => {
    const cfg        = VERDICT_CONFIG[interest.verdict] ?? VERDICT_CONFIG.ok
    const scoreColor = getScoreColor(interest.total_interest_score)
    const metrics = [
      { label: 'Capt. Diversity', value: Math.round(interest.captain_diversity * 10),      color: getScoreColor(interest.captain_diversity * 10)      },
      { label: 'Differentials',   value: Math.round(interest.differentials_captains * 10), color: getScoreColor(interest.differentials_captains * 10) },
      { label: 'Chip Activity',   value: Math.round(interest.chips_usability * 10),        color: getScoreColor(interest.chips_usability * 10)        },
    ]
    return (
      <div style={{ backgroundColor: paperBg, borderRadius: 4, padding: '12px 14px', boxShadow: paperShadow }}>
        {sectionTitle('AI Interest Feedback')}

        {/* Gauge + overlay — verdict badge and score sit inside the arc */}
        <div style={{ position: 'relative', width: '100%' }}>
          <ExportGauge score={interest.total_interest_score} color={scoreColor} />
          <div style={{ position: 'absolute', bottom: 2, left: '50%', transform: 'translateX(-50%)', textAlign: 'center', pointerEvents: 'none', whiteSpace: 'nowrap' }}>
            {/* Verdict badge */}
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 4, backgroundColor: cfg.trackColor, border: `1px solid ${cfg.color}35`, marginBottom: 4 }}>
              <RIcon icon={cfg.Icon} size={11} color={cfg.color} />
              <span style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.62rem', color: cfg.color, letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                {cfg.label}
              </span>
            </div>
            {/* Score */}
            <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '1.75rem', lineHeight: 1, color: scoreColor }}>
              {interest.total_interest_score}
            </div>
            <div style={{ fontFamily: 'PremierLeagueRegular, Arial, sans-serif', fontSize: '0.54rem', opacity: 0.38, letterSpacing: '0.08em', marginTop: 1 }}>
              /100
            </div>
          </div>
        </div>

        {/* Inline scores */}
        <div style={{ display: 'flex', justifyContent: 'space-between', margin: '6px 0 5px' }}>
          {metrics.map(({ label, value, color: c }) => (
            <div key={label} style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontFamily: 'PremierLeagueRegular, Arial, sans-serif', fontSize: '0.62rem', opacity: 0.6, marginBottom: 2 }}>{label}</div>
              <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.85rem', color: c }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div style={{ padding: '5px 7px 5px 9px', borderRadius: 3, backgroundColor: isDarkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)', borderLeft: `2.5px solid ${scoreColor}` }}>
          <div style={{ fontFamily: 'PremierLeagueRegular, Arial, sans-serif', fontSize: '0.68rem', fontStyle: 'italic', opacity: 0.8, lineHeight: '1.35', margin: 0 }}>
            {interest.summary}
          </div>
        </div>
      </div>
    )
  })() : null

  return (
    <div
      id="export-preview"
      style={{
        width: '1100px',
        backgroundColor: bgColor,
        padding: '36px 40px 40px',
        fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
        color: textColor,
        boxSizing: 'border-box',
        border: `5px solid ${borderColor}`,
        position: 'relative',
      }}
    >
      {/* ── Logo ── */}
      <div style={{ position: 'absolute', top: 20, left: 20, width: 48, height: 48, borderRadius: '50%', backgroundColor: colors.ALMOST_BLACK, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 10, boxSizing: 'border-box', opacity: 0.7 }}>
        <img src={FPL_CHERMESH_LOGO} alt="FPL Chermesh Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>

      {/* ── Header ── */}
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <h1 style={{ margin: 0, fontSize: '32px', fontFamily: 'PremierLeagueBold, Arial, sans-serif', color: textColor, lineHeight: 1.2 }}>
          {leagueName}
        </h1>
        <h2 style={{ margin: '8px 0 0', fontSize: '18px', fontFamily: 'PremierLeagueRegular, Arial, sans-serif', color: textColor, fontWeight: 'normal' }}>
          Captains &amp; Chips · GW {gameweek}
        </h2>
      </div>

      {/* ── Horizontal content row ── */}
      <div style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>

        {/* LEFT: Captains */}
        <div style={{ flex: '1 1 0', minWidth: 0, backgroundColor: paperBg, borderRadius: 4, padding: 16, boxShadow: paperShadow }}>
          {sectionTitle('Captains')}
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.85rem' }}>
            <thead>
              <tr>
                <th style={thStyle({ width: 32, textAlign: 'center' })}> </th>
                <th style={thStyle()}>Player</th>
                <th style={thStyle({ textAlign: 'center' })}>Count</th>
                <th style={thStyle({ textAlign: 'center' })}>%</th>
                <th style={thStyle({ textAlign: 'center' })}>Triple</th>
                <th style={thStyle({ textAlign: 'center' })}>TSB%</th>
              </tr>
            </thead>
            <tbody>
              {sortedCaptains.map((c) => {
                const pct  = totalTeams ? formatDecimal((c.count / totalTeams) * 100) : 0
                const tsb  = parseFloat(c.player.selected_by_percent ?? '0').toFixed(1)
                return (
                  <tr key={c.player.id}>
                    <td style={tdStyle(false, { textAlign: 'center', width: 32 })}>
                      {shirtImages[c.player.team] && (
                        <img src={shirtImages[c.player.team]} alt="" style={{ width: 22, height: 22, objectFit: 'contain', display: 'block', margin: '0 auto' }} />
                      )}
                    </td>
                    <td style={tdStyle(true)}>{c.player.web_name}</td>
                    <td style={tdStyle(true, { textAlign: 'center' })}>{c.count}</td>
                    <td style={tdStyle(false, { textAlign: 'center' })}>{pct}%</td>
                    <td style={tdStyle(false, { textAlign: 'center' })}>{c.triple}</td>
                    <td style={tdStyle(false, { textAlign: 'center' })}>{tsb}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* RIGHT: Chips + Interest */}
        <div style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Chips */}
          <div style={{ backgroundColor: paperBg, borderRadius: 4, padding: 16, boxShadow: paperShadow }}>
            {sectionTitle('Chips')}
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: '0.85rem' }}>
              <thead>
                <tr>
                  <th style={thStyle()}>Chip</th>
                  <th style={thStyle({ textAlign: 'center' })}>Count</th>
                  <th style={thStyle({ textAlign: 'center' })}>%</th>
                </tr>
              </thead>
              <tbody>
                {sortedChips.map((ch) => {
                  const pct = totalTeams ? formatDecimal((ch.count / totalTeams) * 100) : 0
                  return (
                    <tr key={ch.chip}>
                      <td style={tdStyle(true)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          {CHIP_ICON[ch.chip] && <img src={CHIP_ICON[ch.chip]} alt="" style={{ width: 20, height: 20, objectFit: 'contain' }} />}
                          {CHIP_LABEL[ch.chip]}
                        </div>
                      </td>
                      <td style={tdStyle(true, { textAlign: 'center' })}>{ch.count}</td>
                      <td style={tdStyle(false, { textAlign: 'center' })}>{pct}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Interest Score */}
          {interestBlock}
        </div>

      </div>
    </div>
  )
}

export default ExportPreview
