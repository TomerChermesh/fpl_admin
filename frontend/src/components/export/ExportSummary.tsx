import React from 'react'
import type { Captain } from 'types/fpl/elements'
import type { GwSummary, GwTransferVerdict, LeagueTemplate, TemplatinessStats } from 'api/league'
import { formatDecimal } from 'utils/numbers'
import { captainEoPct, captainGwPoints, captainPct, resolveLeagueTeamCount } from 'utils/leagueTeamCount'
import { signedPoints, verdictSubtitle } from 'utils/transferVerdict'
import { labelShift, scoreHue, scoreStrip } from 'utils/scoreStrip'
import ExportTemplatePitch from 'components/export/ExportTemplatePitch'
import {
  CHARACTER_ACCENT,
  GafferIcon,
  OracleIcon,
  OwnGoalIcon,
  SheepIcon,
} from 'components/structure/CharacterIcons'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { colors } from 'constants/colors'
import { pageBackground } from 'constants/theme'
import { exportStyles } from 'components/export/exportStyles'

interface Props {
  leagueName: string
  gameweek: string
  captains: Captain[]
  totalTeams: number
  summary: GwSummary
  isDarkMode?: boolean
  shirtImages?: Record<number, string>
  gkShirtImages?: Record<number, string>
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
}

const BOLD = 'PremierLeagueBold, Arial, sans-serif'

const PLACE = {
  1: { height: 80, color: '#E3B341', label: '1' },
  2: { height: 58, color: '#C5CDD6', label: '2' },
  3: { height: 42, color: '#C4844A', label: '3' },
} as const

const ExportSummary: React.FC<Props> = ({
  leagueName,
  gameweek,
  captains,
  totalTeams,
  summary,
  isDarkMode = false,
  shirtImages = {},
  gkShirtImages = {},
  leagueTemplate,
  templatiness,
}) => {
  const bgColor = isDarkMode ? colors.RICH_BLACK : colors.MOONSTONE
  const borderColor = isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(224,224,224,1)'
  const { textColor, card, cardHeader, th, td, accentTile, characterRow } = exportStyles(isDarkMode)
  const leagueSize = resolveLeagueTeamCount(totalTeams, captains)
  const rankedCaptains = [...captains]
    .filter((captain) => captain.player.id > 0)
    .sort((a, b) => captainGwPoints(b) - captainGwPoints(a) || b.count - a.count)

  const slots = [
    summary.leaders[1] ? { place: 2 as const, team: summary.leaders[1] } : null,
    summary.leaders[0] ? { place: 1 as const, team: summary.leaders[0] } : null,
    summary.leaders[2] ? { place: 3 as const, team: summary.leaders[2] } : null,
  ].filter((slot): slot is { place: 1 | 2 | 3; team: (typeof summary.leaders)[number] } => slot !== null)

  const benchRow = (role: 'gaffer' | 'sheep', team: NonNullable<GwSummary['bench_sheep']>) =>
    characterRow({
      icon: role === 'gaffer' ? <GafferIcon size={36} /> : <SheepIcon size={36} />,
      label: role === 'gaffer' ? 'The Gaffer' : 'The Sheep',
      accent: role === 'gaffer' ? '#2e7d32' : '#B43631',
      title: team.entry_name || '—',
      subtitle: team.manager_name,
      value: team.points,
      valueLabel: 'on bench',
    })

  const verdictRow = (role: 'hero' | 'flop', verdict: GwTransferVerdict) =>
    characterRow({
      icon: role === 'hero' ? <OracleIcon size={36} /> : <OwnGoalIcon size={36} />,
      label: role === 'hero' ? 'The Oracle' : 'The Own Goal',
      accent: role === 'hero' ? CHARACTER_ACCENT.oracle : CHARACTER_ACCENT.ownGoal,
      title: verdict.entry_name || '—',
      subtitle: verdictSubtitle(verdict, role === 'hero'),
      value: signedPoints(verdict.points),
      valueColor: role === 'hero' ? '#2e7d32' : colors.CARMINE_RED,
      valueLabel: 'net pts',
    })

  const markerLabel: React.CSSProperties = {
    fontFamily: BOLD,
    fontSize: '0.56rem',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
    lineHeight: 1,
  }
  const extremeTile = (label: string, value: number, accent: string, align: 'left' | 'right') =>
    accentTile(
      accent,
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: align === 'left' ? 'row-reverse' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
        }}
      >
        <div style={{ fontFamily: BOLD, fontSize: '0.55rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: accent }}>{label}</div>
        <div style={{ fontFamily: BOLD, fontSize: '1.2rem', lineHeight: 1 }}>{value}</div>
      </div>,
      { padding: '6px 12px' },
    )
  const scores = summary.scores ?? []
  const strip = scoreStrip(scores, summary.worst, summary.best)
  const avgT = strip.pos(summary.avg)
  const medianT = strip.pos(summary.median)
  const DOT = 8
  const STEP = DOT + 2

  return (
    <div
      id="export-summary"
      style={{
        width: 1100,
        backgroundColor: bgColor,
        backgroundImage: isDarkMode ? pageBackground.dark : pageBackground.light,
        padding: '36px 40px 40px',
        fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
        color: textColor,
        boxSizing: 'border-box',
        border: `5px solid ${borderColor}`,
      }}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '48px 1fr 48px', gap: 12, alignItems: 'start', marginBottom: 24 }}>
        <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: colors.ALMOST_BLACK, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 10, boxSizing: 'border-box', opacity: 0.7 }}>
          <img src={FPL_CHERMESH_LOGO} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
        <div style={{ textAlign: 'center', alignSelf: 'center' }}>
          <h1 style={{ margin: 0, fontSize: 32, fontFamily: 'PremierLeagueBold, Arial, sans-serif', color: textColor, lineHeight: 1.2 }}>{leagueName}</h1>
          <h2 style={{ margin: '8px 0 0', fontSize: 18, fontFamily: 'PremierLeagueRegular, Arial, sans-serif', color: textColor, fontWeight: 'normal' }}>
            GW {gameweek} Summary
          </h2>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={card()}>
            {cardHeader('Captains')}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
              <thead>
                <tr>
                  {['', 'Player', 'Pts', 'Cap.', 'Cap.%', 'EO%', 'TSB%', 'Triple'].map((label) => (
                    <th
                      key={label || 'shirt'}
                      style={th({ textAlign: label === 'Player' || label === '' ? 'left' : 'center' })}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rankedCaptains.map((captain, index) => {
                  const last = index === rankedCaptains.length - 1
                  const cell = (extra?: React.CSSProperties): React.CSSProperties =>
                    td(last, { textAlign: 'center', whiteSpace: 'nowrap', ...extra })
                  return (
                    <tr key={captain.player.id}>
                      <td style={cell({ textAlign: 'center', width: 28 })}>
                        {shirtImages[captain.player.team] ? (
                          <img src={shirtImages[captain.player.team]} alt="" style={{ width: 20, height: 20, objectFit: 'contain', display: 'block' }} />
                        ) : null}
                      </td>
                      <td style={cell({ textAlign: 'left', fontFamily: 'PremierLeagueBold, Arial, sans-serif' })}>{captain.player.web_name}</td>
                      <td style={cell({ fontFamily: 'PremierLeagueBold, Arial, sans-serif' })}>{captainGwPoints(captain)}</td>
                      <td style={cell({ fontFamily: 'PremierLeagueBold, Arial, sans-serif' })}>{captain.count}</td>
                      <td style={cell()}>{formatDecimal(captainPct(captain.count, totalTeams, captains))}%</td>
                      <td style={cell()}>{formatDecimal(captainEoPct(captain, leagueSize))}%</td>
                      <td style={cell()}>{formatDecimal(parseFloat(captain.player.selected_by_percent ?? '0') || 0)}%</td>
                      <td style={cell()}>{captain.triple}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div style={{ display: 'flex', gap: 16 }}>
            <div style={card({ flex: '1 1 0' })}>
              {cardHeader('Bench Watch')}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {summary.bench_gaffer ? benchRow('gaffer', summary.bench_gaffer) : null}
                {summary.bench_sheep ? (
                  benchRow('sheep', summary.bench_sheep)
                ) : (
                  <div style={{ fontSize: '0.75rem', opacity: 0.75 }}>No sheep this GW, nobody left points on the bench</div>
                )}
              </div>
            </div>

            {summary.transfer_hero !== undefined ? (
              <div style={card({ flex: '1 1 0' })}>
                {cardHeader('Transfer Verdict')}
                {summary.transfer_hero || summary.transfer_flop ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {summary.transfer_hero ? verdictRow('hero', summary.transfer_hero) : null}
                    {summary.transfer_flop ? verdictRow('flop', summary.transfer_flop) : null}
                  </div>
                ) : (
                  <div style={{ fontSize: '0.75rem', opacity: 0.75 }}>No transfers to judge this GW</div>
                )}
              </div>
            ) : null}
          </div>

          <div style={card()}>
            {cardHeader('GW Leaders')}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 10, minHeight: 150 }}>
              {slots.map(({ place, team }) => (
                <div key={team.entry} style={{ flex: 1, maxWidth: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                  <div style={{ fontFamily: BOLD, fontSize: '1.15rem', lineHeight: 1 }}>{team.points}</div>
                  <div style={{ fontFamily: BOLD, fontSize: '0.66rem', marginTop: 4, textAlign: 'center', width: '100%', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{team.entry_name || '—'}</div>
                  <div style={{ fontSize: '0.58rem', opacity: 0.65, marginBottom: 5, textAlign: 'center', width: '100%', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{team.manager_name}</div>
                  <div style={{ width: '100%', height: PLACE[place].height, borderRadius: '8px 8px 3px 3px', background: PLACE[place].color, display: 'flex', justifyContent: 'center', paddingTop: 6, boxSizing: 'border-box' }}>
                    <span style={{ fontFamily: BOLD, fontSize: place === 1 ? 22 : 17, color: '#1a1408', lineHeight: 1 }}>{PLACE[place].label}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ width: 420, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={card()}>
            {cardHeader(`GW ${gameweek} Scores`)}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {extremeTile('Lowest', summary.worst, colors.CARMINE_RED, 'left')}
              {extremeTile('Highest', summary.best, '#2e7d32', 'right')}
            </div>
            {scores.length > 1 ? (
              <div style={{ marginTop: 14, padding: `0 ${DOT / 2}px` }}>
                <div style={{ position: 'relative', height: strip.maxStack * STEP, marginTop: 22 }}>
                  {strip.dots.map((d) => (
                    <div
                      key={`${d.score}-${d.level}`}
                      style={{
                        position: 'absolute',
                        left: `${d.t * 100}%`,
                        bottom: d.level * STEP,
                        width: DOT,
                        height: DOT,
                        borderRadius: '50%',
                        transform: 'translateX(-50%)',
                        backgroundColor: scoreHue(d.t),
                        boxShadow: isDarkMode ? '0 0 0 1.5px rgba(0,0,0,0.35)' : '0 0 0 1.5px rgba(255,255,255,0.9)',
                      }}
                    />
                  ))}
                  <div style={{ position: 'absolute', left: `${avgT * 100}%`, top: -6, bottom: -8, borderLeft: `2px dashed ${textColor}`, opacity: 0.55 }} />
                  <div style={{ ...markerLabel, position: 'absolute', left: `${avgT * 100}%`, top: -18, transform: `translateX(${labelShift(avgT)})` }}>
                    Avg {formatDecimal(summary.avg)}
                  </div>
                </div>
                <div
                  style={{
                    position: 'relative',
                    height: 6,
                    marginTop: 8,
                    borderRadius: 999,
                    background: `linear-gradient(90deg, ${scoreHue(0)} 0%, ${scoreHue(0.5)} 50%, ${scoreHue(1)} 100%)`,
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: `${medianT * 100}%`,
                      top: '50%',
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: isDarkMode ? colors.ALMOST_BLACK : colors.WHITE,
                      border: `2.5px solid ${textColor}`,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>
                <div style={{ position: 'relative', height: 20 }}>
                  <div style={{ ...markerLabel, position: 'absolute', left: `${medianT * 100}%`, top: 9, transform: `translateX(${labelShift(medianT)})` }}>
                    Median {formatDecimal(summary.median)}
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 16, marginTop: 12 }}>
                <div style={markerLabel}>Median {formatDecimal(summary.median)}</div>
                <div style={markerLabel}>Avg {formatDecimal(summary.avg)}</div>
              </div>
            )}
          </div>

          {leagueTemplate?.players?.length ? (
            <div style={card()}>
              <ExportTemplatePitch
                template={leagueTemplate}
                templatiness={templatiness ?? null}
                totalTeams={leagueSize}
                shirtImages={shirtImages}
                gkShirtImages={gkShirtImages}
                isDarkMode={isDarkMode}
                embedded
                showGwPoints
                templateGwPoints={summary.template_gw_points}
                leagueAvgPoints={summary.avg}
              />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default ExportSummary
