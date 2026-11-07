import React from 'react'
import type { Captain } from 'types/fpl/elements'
import type { GwSummary, LeagueTemplate, TemplatinessStats } from 'api/league'
import { formatDecimal } from 'utils/numbers'
import { captainEoPct, captainGwPoints, captainPct, resolveLeagueTeamCount } from 'utils/leagueTeamCount'
import ExportTemplatePitch from 'components/export/ExportTemplatePitch'
import { GafferIcon, SheepIcon } from 'components/structure/BenchIcons'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { colors } from 'constants/colors'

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
  const textColor = isDarkMode ? colors.WHITE : colors.ALMOST_BLACK
  const paperBg = isDarkMode ? colors.ALMOST_BLACK : colors.WHITE
  const borderColor = isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(224,224,224,1)'
  const paperShadow = '0px 2px 1px -1px rgba(0,0,0,0.2),0px 1px 1px rgba(0,0,0,0.14),0px 1px 3px rgba(0,0,0,0.12)'
  const leagueSize = resolveLeagueTeamCount(totalTeams, captains)
  const rankedCaptains = [...captains]
    .filter((captain) => captain.player.id > 0)
    .sort((a, b) => captainGwPoints(b) - captainGwPoints(a) || b.count - a.count)

  const paper = (extra?: React.CSSProperties): React.CSSProperties => ({
    backgroundColor: paperBg,
    borderRadius: 4,
    padding: '12px 14px',
    boxShadow: paperShadow,
    ...extra,
  })

  const title = (text: string) => (
    <h3 style={{ margin: '0 0 10px', fontSize: 14, fontFamily: 'PremierLeagueBold, Arial, sans-serif', color: textColor, fontWeight: 500 }}>
      {text}
    </h3>
  )

  const slots = [
    summary.leaders[1] ? { place: 2 as const, team: summary.leaders[1] } : null,
    summary.leaders[0] ? { place: 1 as const, team: summary.leaders[0] } : null,
    summary.leaders[2] ? { place: 3 as const, team: summary.leaders[2] } : null,
  ].filter((slot): slot is { place: 1 | 2 | 3; team: (typeof summary.leaders)[number] } => slot !== null)

  const benchRow = (role: 'gaffer' | 'sheep', team: NonNullable<GwSummary['bench_sheep']>) => {
    const accent = role === 'gaffer' ? '#2e7d32' : '#B43631'
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 10px',
          borderRadius: 8,
          borderLeft: `4px solid ${accent}`,
          background: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,34,41,0.03)',
        }}
      >
        <div style={{ flexShrink: 0, display: 'flex' }}>
          {role === 'gaffer' ? <GafferIcon size={36} /> : <SheepIcon size={36} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.55rem', letterSpacing: '0.08em', textTransform: 'uppercase', color: accent }}>
            {role === 'gaffer' ? 'The Gaffer' : 'The Sheep'}
          </div>
          <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.8rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {team.entry_name || '—'}
          </div>
          <div style={{ fontSize: '0.64rem', opacity: 0.65, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team.manager_name}</div>
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '1.2rem', lineHeight: 1 }}>{team.points}</div>
          <div style={{ fontSize: '0.55rem', opacity: 0.65 }}>on bench</div>
        </div>
      </div>
    )
  }

  const scoreTiles = [
    { label: 'Best Score', value: String(summary.best) },
    { label: 'Worst Score', value: String(summary.worst) },
    { label: 'Median', value: formatDecimal(summary.median) },
    { label: 'Avg', value: formatDecimal(summary.avg) },
  ]

  return (
    <div
      id="export-summary"
      style={{
        width: 1100,
        backgroundColor: bgColor,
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

      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={paper()}>
            {title('Captains')}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem' }}>
              <thead>
                <tr>
                  {['', 'Player', 'Pts', 'Cap.', 'Cap.%', 'EO%', 'TSB%', 'Triple'].map((label) => (
                    <th
                      key={label || 'shirt'}
                      style={{
                        padding: '5px 8px',
                        textAlign: label === 'Player' || label === '' ? 'left' : 'center',
                        fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                        fontSize: '0.78rem',
                        color: textColor,
                        borderBottom: `1px solid ${borderColor}`,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rankedCaptains.map((captain, index) => {
                  const last = index === rankedCaptains.length - 1
                  const cell = (extra?: React.CSSProperties): React.CSSProperties => ({
                    padding: '4px 8px',
                    borderBottom: last ? 'none' : `1px solid ${borderColor}`,
                    fontSize: '0.78rem',
                    color: textColor,
                    textAlign: 'center',
                    whiteSpace: 'nowrap',
                    ...extra,
                  })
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

          <div style={{ display: 'flex', gap: 12 }}>
            <div style={paper({ flex: '1 1 0', minWidth: 0 })}>
              {title('GW Leaders')}
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, minHeight: 150 }}>
                {slots.map(({ place, team }) => (
                  <div key={team.entry} style={{ flex: 1, maxWidth: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 0 }}>
                    <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '1.15rem', lineHeight: 1 }}>{team.points}</div>
                    <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.66rem', marginTop: 4, textAlign: 'center', width: '100%', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{team.entry_name || '—'}</div>
                    <div style={{ fontSize: '0.58rem', opacity: 0.65, marginBottom: 5, textAlign: 'center', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{team.manager_name}</div>
                    <div style={{ width: '100%', height: PLACE[place].height, borderRadius: '8px 8px 3px 3px', background: PLACE[place].color, display: 'flex', justifyContent: 'center', paddingTop: 6, boxSizing: 'border-box' }}>
                      <span style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: place === 1 ? 22 : 17, color: '#1a1408', lineHeight: 1 }}>{PLACE[place].label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={paper({ flex: '1 1 0', minWidth: 0 })}>
              {title('Bench Watch')}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {summary.bench_gaffer ? benchRow('gaffer', summary.bench_gaffer) : null}
                {summary.bench_sheep ? (
                  benchRow('sheep', summary.bench_sheep)
                ) : (
                  <div style={{ fontSize: '0.75rem', opacity: 0.75 }}>No sheep this GW, nobody left points on the bench</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div style={{ width: 420, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {scoreTiles.map((tile) => (
              <div key={tile.label} style={{ ...paper({ padding: '10px 12px' }), borderRadius: 8 }}>
                <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.58rem', letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.65 }}>{tile.label}</div>
                <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '1.35rem', lineHeight: 1.15 }}>{tile.value}</div>
              </div>
            ))}
          </div>

          {leagueTemplate?.players?.length ? (
            <div style={paper({ padding: '8px 8px 6px' })}>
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
