import React from 'react'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import { CHIP_LABEL, CHIP_ICON } from 'types/fpl/chips'
import type { InterestScore, LeagueTemplate, TemplatinessStats } from 'api/league'
import type { LeagueTransferStats, TransferHighlightPlayer } from 'types/fpl/transfers'
import {
  BandwagonIcon,
  CHARACTER_ACCENT,
  GamblerIcon,
  PiggyBankIcon,
  ShownTheDoorIcon,
  TaxBillIcon,
  WheelerDealerIcon,
} from 'components/structure/CharacterIcons'
import { VERDICT_CONFIG } from 'constants/interest'
import { getScoreColor } from 'utils/scoreColor'
import { formatDecimal } from 'utils/numbers'
import { captainPct, resolveLeagueTeamCount } from 'utils/leagueTeamCount'
import ExportTemplatePitch from 'components/export/ExportTemplatePitch'
import InterestScoreBadge from 'components/structure/InterestScoreBadge'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { colors } from 'constants/colors'
import { pageBackground, radius } from 'constants/theme'
import { exportStyles } from 'components/export/exportStyles'

interface ExportPreviewProps {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  totalTeams: number
  isDarkMode?: boolean
  shirtImages?: Record<number, string>
  gkShirtImages?: Record<number, string>
  interest?: InterestScore | null
  leagueTemplate?: LeagueTemplate | null
  templatiness?: TemplatinessStats | null
  transferStats?: LeagueTransferStats | null
}

const PITCH_COL_W = 420

const ExportPreview: React.FC<ExportPreviewProps> = ({
  leagueName,
  gameweek,
  captains,
  chips,
  totalTeams,
  isDarkMode = false,
  shirtImages = {},
  gkShirtImages = {},
  interest,
  leagueTemplate,
  templatiness,
  transferStats,
}) => {
  const sortedCaptains = [...captains].sort((a, b) => b.count - a.count)
  const sortedChips    = [...chips].filter((ch) => ch.count > 0).sort((a, b) => b.count - a.count)
  const leagueSize = resolveLeagueTeamCount(totalTeams, captains)

  const bgColor       = isDarkMode ? colors.RICH_BLACK  : colors.MOONSTONE
  const borderColor   = isDarkMode ? 'rgba(255,255,255,0.12)' : 'rgba(224,224,224,1)'
  const { textColor, card, tile, cardHeader, th, td, characterRow } = exportStyles(isDarkMode)

  const thStyle = (extra?: React.CSSProperties): React.CSSProperties => th({ padding: '5px 10px', ...extra })

  const tdStyle = (bold = false, extra?: React.CSSProperties, isLast = false): React.CSSProperties =>
    td(isLast, {
      padding: '4px 10px',
      fontFamily: bold ? 'PremierLeagueBold, Arial, sans-serif' : 'PremierLeagueRegular, Arial, sans-serif',
      fontSize: '0.8rem',
      ...extra,
    })

  const lastRowTd = (bold = false, extra?: React.CSSProperties): React.CSSProperties => tdStyle(bold, extra, true)

  // ── Interest card (metrics + summary, score badge top-right) ──
  const interestCfg = interest ? VERDICT_CONFIG[interest.verdict] ?? VERDICT_CONFIG.ok : null
  const interestScoreColor = interest ? getScoreColor(interest.total_interest_score) : undefined

  const interestDetailsCard = interest && interestScoreColor && interestCfg ? (() => {
    const xfer = interest.transfer_activity ?? 0
    const metrics = [
      { label: 'Capt. Diversity', value: Math.round(interest.captain_diversity * 10), color: getScoreColor(interest.captain_diversity * 10) },
      { label: 'Differentials', value: Math.round(interest.differentials_captains * 10), color: getScoreColor(interest.differentials_captains * 10) },
      { label: 'Chip Activity', value: Math.round(interest.chips_usability * 10), color: getScoreColor(interest.chips_usability * 10) },
      { label: 'Transfers', value: Math.round(xfer * 10), color: getScoreColor(xfer * 10) },
    ]
    return (
      <div style={card()}>
        {cardHeader('Interest Score', <InterestScoreBadge score={interest.total_interest_score} verdict={interest.verdict} />)}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          {metrics.map(({ label, value, color: c }) => (
            <div key={label} style={{ textAlign: 'center', flex: 1 }}>
              <div style={{ fontFamily: 'PremierLeagueRegular, Arial, sans-serif', fontSize: '0.52rem', opacity: 0.6, marginBottom: 2, lineHeight: 1.15 }}>{label}</div>
              <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: '0.8rem', color: c }}>{value}</div>
            </div>
          ))}
        </div>
        <div
          style={tile({
            padding: '6px 10px',
            borderLeft: `2.5px solid ${interestScoreColor}`,
          })}
        >
          <div
            style={{
              fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
              fontSize: '0.65rem',
              fontStyle: 'italic',
              opacity: 0.8,
              lineHeight: '1.35',
              margin: 0,
            }}
          >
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
        backgroundImage: isDarkMode ? pageBackground.dark : pageBackground.light,
        padding: '36px 40px 40px',
        fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
        color: textColor,
        boxSizing: 'border-box',
        border: `5px solid ${borderColor}`,
        position: 'relative',
      }}
    >
      {/* ── Header row: logo | centered title ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '48px 1fr 48px',
          gap: 12,
          alignItems: 'start',
          marginBottom: 28,
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: '50%',
            backgroundColor: colors.ALMOST_BLACK,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 10,
            boxSizing: 'border-box',
            opacity: 0.7,
          }}
        >
          <img src={FPL_CHERMESH_LOGO} alt="FPL Chermesh Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>

        <div style={{ textAlign: 'center', alignSelf: 'center' }}>
          <h1 style={{ margin: 0, fontSize: '32px', fontFamily: 'PremierLeagueBold, Arial, sans-serif', color: textColor, lineHeight: 1.2 }}>
            {leagueName}
          </h1>
          <h2 style={{ margin: '8px 0 0', fontSize: '18px', fontFamily: 'PremierLeagueRegular, Arial, sans-serif', color: textColor, fontWeight: 'normal' }}>
            GW {gameweek} Preview
          </h2>
        </div>
      </div>

      {/* Two columns: tables left | interest + pitch right */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>

        {/* LEFT — tables only */}
        <div style={{ flex: '1 1 0', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={card()}>
            {cardHeader('Captains')}
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.78rem', tableLayout: 'fixed' }}>
              <colgroup>
                <col style={{ width: '6%' }} />
                <col style={{ width: '24%' }} />
                <col style={{ width: '14%' }} />
                <col style={{ width: '17%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '13%' }} />
              </colgroup>
              <thead>
                <tr>
                  <th style={thStyle({ textAlign: 'center', padding: '5px 4px' })}> </th>
                  <th style={thStyle({ padding: '5px 8px' })}>Player</th>
                  <th style={thStyle({ textAlign: 'center', padding: '5px 8px', whiteSpace: 'nowrap' })}>Cap.</th>
                  <th style={thStyle({ textAlign: 'center', padding: '5px 8px', whiteSpace: 'nowrap' })}>Cap.%</th>
                  <th style={thStyle({ textAlign: 'center', padding: '5px 8px', whiteSpace: 'nowrap' })}>EO%</th>
                  <th style={thStyle({ textAlign: 'center', padding: '5px 8px', whiteSpace: 'nowrap' })}>TSB%</th>
                  <th style={thStyle({ textAlign: 'center', padding: '5px 8px', whiteSpace: 'nowrap' })}>Triple</th>
                </tr>
              </thead>
              <tbody>
                {sortedCaptains.map((c, i) => {
                  const pct = formatDecimal(captainPct(c.count, totalTeams, captains))
                  const tsb = formatDecimal(parseFloat(c.player.selected_by_percent ?? '0') || 0)
                  const eoBackend =
                    typeof c.starts_league_effective_pct === 'number' ? c.starts_league_effective_pct : null
                  const startsWeightSum = c.starts_league_weight_sum
                  const eoRaw =
                    eoBackend !== null
                      ? eoBackend
                      : leagueSize && typeof startsWeightSum === 'number'
                        ? (startsWeightSum / leagueSize) * 100
                        : 0
                  const eo = formatDecimal(eoRaw)
                  const cell = i === sortedCaptains.length - 1 ? lastRowTd : tdStyle
                  const numCell = (bold = false) => cell(bold, { textAlign: 'center', padding: '4px 8px', whiteSpace: 'nowrap' })
                  return (
                    <tr key={c.player.id}>
                      <td style={cell(false, { textAlign: 'center', padding: '4px 4px' })}>
                        {shirtImages[c.player.team] && (
                          <img src={shirtImages[c.player.team]} alt="" style={{ width: 20, height: 20, objectFit: 'contain', display: 'block', margin: '0 auto' }} />
                        )}
                      </td>
                      <td style={cell(true, { padding: '4px 8px' })}>{c.player.web_name}</td>
                      <td style={numCell(true)}>{c.count}</td>
                      <td style={numCell()}>{pct}%</td>
                      <td style={numCell()}>{eo}%</td>
                      <td style={numCell()}>{tsb}%</td>
                      <td style={numCell()}>{c.triple}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div style={card()}>
            {cardHeader('Chips')}
            {sortedChips.length === 0 ? (
              <div
                style={{
                  fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
                  fontSize: '0.8rem',
                  color: textColor,
                  opacity: 0.75,
                  padding: '2px 2px 4px',
                }}
              >
                No team activated a chip this GW
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '52%' }} />
                  <col style={{ width: '24%' }} />
                  <col style={{ width: '24%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th style={thStyle({ padding: '5px 8px' })}>Chip</th>
                    <th style={thStyle({ textAlign: 'center', padding: '5px 10px', whiteSpace: 'nowrap' })}>Used</th>
                    <th style={thStyle({ textAlign: 'center', padding: '5px 10px', whiteSpace: 'nowrap' })}>Used %</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedChips.map((ch, i) => {
                    const pct = leagueSize ? formatDecimal((ch.count / leagueSize) * 100) : 0
                    const cell = i === sortedChips.length - 1 ? lastRowTd : tdStyle
                    return (
                      <tr key={ch.chip}>
                        <td style={cell(true, { padding: '4px 8px' })}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            {CHIP_ICON[ch.chip] && <img src={CHIP_ICON[ch.chip]} alt="" style={{ width: 18, height: 18, objectFit: 'contain', flexShrink: 0 }} />}
                            {CHIP_LABEL[ch.chip]}
                          </div>
                        </td>
                        <td style={cell(true, { textAlign: 'center', padding: '4px 10px', whiteSpace: 'nowrap' })}>{ch.count}</td>
                        <td style={cell(false, { textAlign: 'center', padding: '4px 10px', whiteSpace: 'nowrap' })}>{pct}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {transferStats ? (() => {
            const distribution = transferStats.penalty_cost_distribution ?? []
            const teamLabel = (count: number) => (count === 1 ? '1 team' : `${count} teams`)
            const pointsBurned = distribution.reduce((sum, b) => sum + b.points * b.count, 0)
            const avgTransfers = formatDecimal(transferStats.avg_transfers)

            const dealer = transferStats.most_gw_transfers
            const hit = transferStats.biggest_hit
            const hasHit = !!hit && hit.points > 0
            const taxed = pointsBurned > 0 && transferStats.penalties_count > 0
            const moveSubtitle = (count: number, verb: string, tied: boolean) =>
              `${verb} by ${leagueSize ? `${Math.round((count / leagueSize) * 100)}%` : teamLabel(count)}${tied ? ' each' : ''}`
            const playersTitle = (players: TransferHighlightPlayer[]) => {
              if (!players.length) return '—'
              const first = players[0]
              return (
                <span style={{ display: 'inline-flex', alignItems: 'flex-start', gap: 5, maxWidth: '100%' }}>
                  {shirtImages[first.team_id] ? (
                    <img src={shirtImages[first.team_id]} alt="" style={{ width: 14, height: 18, objectFit: 'contain', flexShrink: 0 }} />
                  ) : null}
                  <span style={{ overflowWrap: 'anywhere' }}>{players.map((p) => p.web_name).join(' / ')}</span>
                </span>
              )
            }
            const characters = [
              dealer?.count > 0
                ? characterRow({
                    icon: <WheelerDealerIcon size={36} />,
                    label: 'The Wheeler-Dealer',
                    accent: CHARACTER_ACCENT.dealer,
                    title: dealer.entry_name || '—',
                    subtitle: dealer.manager_name || 'Busiest in the market',
                    value: dealer.count,
                    valueLabel: dealer.count === 1 ? 'transfer' : 'transfers',
                  })
                : null,
              characterRow({
                icon: <PiggyBankIcon size={36} />,
                label: 'The Piggy Bank',
                accent: CHARACTER_ACCENT.saver,
                title: 'Rolled a transfer',
                subtitle: leagueSize
                  ? `${Math.round(transferStats.save_transfer_pct)}% · avg. ${avgTransfers} transfers`
                  : `Avg. ${avgTransfers} transfers per team`,
                value: transferStats.save_transfer_count,
                valueLabel: transferStats.save_transfer_count === 1 ? 'team' : 'teams',
              }),
              transferStats.most_transferred_in?.count > 0
                ? characterRow({
                    icon: <BandwagonIcon size={36} />,
                    label: 'The Bandwagon',
                    accent: CHARACTER_ACCENT.bandwagon,
                    title: playersTitle(transferStats.most_transferred_in.players),
                    subtitle: moveSubtitle(transferStats.most_transferred_in.count, 'Brought in', transferStats.most_transferred_in.players.length > 1),
                    value: transferStats.most_transferred_in.count,
                    valueLabel: 'in',
                  })
                : null,
              transferStats.most_transferred_out?.count > 0
                ? characterRow({
                    icon: <ShownTheDoorIcon size={36} />,
                    label: 'Shown the Door',
                    accent: CHARACTER_ACCENT.door,
                    title: playersTitle(transferStats.most_transferred_out.players),
                    subtitle: moveSubtitle(transferStats.most_transferred_out.count, 'Sold', transferStats.most_transferred_out.players.length > 1),
                    value: transferStats.most_transferred_out.count,
                    valueLabel: 'out',
                  })
                : null,
              characterRow({
                icon: <GamblerIcon size={36} />,
                label: 'The Gambler',
                accent: CHARACTER_ACCENT.gambler,
                title: hasHit ? hit.entry_name || '—' : 'Nobody gambled',
                subtitle: hasHit ? hit.manager_name || 'Biggest hit this GW' : 'No hits taken this GW',
                value: hasHit ? `-${hit.points}` : 0,
                valueColor: hasHit ? colors.CARMINE_RED : undefined,
                valueLabel: 'pts hit',
              }),
              characterRow({
                icon: <TaxBillIcon size={36} />,
                label: 'Tax Season',
                accent: CHARACTER_ACCENT.taxes,
                title: taxed ? `${teamLabel(transferStats.penalties_count)} paid up` : 'Tax-free week',
                subtitle: taxed
                  ? `${leagueSize ? `${Math.round(transferStats.penalties_pct)}% · ` : ''}avg. -${formatDecimal(pointsBurned / transferStats.penalties_count)} each`
                  : 'No points burned this GW',
                value: taxed ? `-${pointsBurned}` : 0,
                valueColor: taxed ? colors.CARMINE_RED : undefined,
                valueLabel: 'total pts burned',
              }),
            ].filter(Boolean)

            return (
              <div style={card()}>
                {cardHeader('Transfers')}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                  {characters.map((node, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'grid',
                        gridColumn: i === characters.length - 1 && characters.length % 2 === 1 ? 'span 2' : undefined,
                      }}
                    >
                      {node}
                    </div>
                  ))}
                </div>

                {distribution.length > 0 ? (
                  <div style={{ marginTop: 12 }}>
                    <div
                      style={{
                        fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                        fontSize: '0.58rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        opacity: 0.65,
                        marginBottom: 8,
                      }}
                    >
                      Minus breakdown
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {distribution.map((bucket) => {
                        const pct = leagueSize ? (bucket.count / leagueSize) * 100 : 0
                        return (
                          <div
                            key={bucket.points}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'baseline',
                              gap: 6,
                              borderRadius: radius.pill,
                              padding: '4px 10px',
                              background: isDarkMode ? 'rgba(180,54,49,0.1)' : 'rgba(180,54,49,0.06)',
                              border: `1px solid ${isDarkMode ? 'rgba(180,54,49,0.22)' : 'rgba(180,54,49,0.14)'}`,
                            }}
                          >
                            <span
                              style={{
                                fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                                fontSize: '0.8rem',
                                color: colors.CARMINE_RED,
                                lineHeight: 1,
                              }}
                            >
                              −{bucket.points}
                            </span>
                            <span style={{ fontFamily: 'PremierLeagueRegular, Arial, sans-serif', fontSize: '0.68rem', lineHeight: 1 }}>
                              {teamLabel(bucket.count)}
                              {leagueSize ? ` · ${formatDecimal(pct)}%` : null}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            )
          })() : null}
        </div>

        {/* RIGHT — interest details + pitch */}
        <div style={{ width: PITCH_COL_W, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {interestDetailsCard}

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
              />
            </div>
          ) : null}
        </div>

      </div>
    </div>
  )
}

export default ExportPreview
