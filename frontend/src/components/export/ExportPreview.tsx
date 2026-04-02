import React from 'react'
import type { Captain } from 'types/fpl/elements'
import type { Chip } from 'types/fpl/chips'
import type { LeagueTransferStats } from 'types/fpl/transfers'
import { CHIP_LABEL, CHIP_ICON } from 'types/fpl/chips'
import { formatDecimal } from 'utils/numbers'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { colors } from 'constants/colors'

interface ExportPreviewProps {
  leagueName: string
  gameweek: string
  captains: Captain[]
  chips: Chip[]
  transferStats?: LeagueTransferStats | null
  totalTeams: number
  isDarkMode?: boolean
  shirtImages?: Record<number, string>
}

const ExportPreview: React.FC<ExportPreviewProps> = ({
  leagueName,
  gameweek,
  captains,
  chips,
  transferStats = null,
  totalTeams,
  isDarkMode = false,
  shirtImages = {}
}) => {
  const sortedCaptains = [...captains].sort((a, b) => b.count - a.count)
  const sortedChips = [...chips].sort((a, b) => b.count - a.count)

  const bgColor = isDarkMode ? colors.RICH_BLACK : colors.MOONSTONE
  const textColor = isDarkMode ? colors.WHITE : colors.ALMOST_BLACK
  const paperBgColor = isDarkMode ? colors.ALMOST_BLACK : colors.WHITE
  const dataGridBgColor = isDarkMode ? colors.ALMOST_BLACK : colors.WHITE
  const headerBgColor = isDarkMode ? colors.ALMOST_BLACK : colors.WHITE
  const rowBgColor = isDarkMode ? colors.ALMOST_BLACK : colors.WHITE
  const borderColor = isDarkMode ? 'rgba(255, 255, 255, 0.12)' : 'rgba(224, 224, 224, 1)'
  const paperShadow = '0px 2px 1px -1px rgba(0,0,0,0.2), 0px 1px 1px 0px rgba(0,0,0,0.14), 0px 1px 3px 0px rgba(0,0,0,0.12)'

  return (
    <div
      id="export-preview"
      style={{
        width: '600px',
        backgroundColor: bgColor,
        padding: '40px',
        fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
        color: textColor,
        boxSizing: 'border-box',
        position: 'relative',
        minHeight: '100vh',
        border: `5px solid ${borderColor}`
      }}
    >
      <div
        style={{
          marginBottom: '10px',
          textAlign: 'center',
          paddingBottom: '30px',
        }}
      >
        <h1
          style={{
            margin: 0,
            fontSize: '36px',
            fontFamily: 'PremierLeagueBold, Arial, sans-serif',
            color: textColor,
            lineHeight: '1.2'
          }}
        >
          {leagueName}
        </h1>
        <h2
          style={{
            margin: '10px 0 0 0',
            fontSize: '20px',
            fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
            color: textColor,
            fontWeight: 'normal'
          }}
        >
          Captains & Chips for GW {gameweek}
        </h2>
      </div>

      <div 
        style={{ 
          marginBottom: '40px',
          backgroundColor: paperBgColor,
          borderRadius: '4px',
          padding: '16px',
          boxShadow: paperShadow
        }}
      >
        <h3
          style={{
            margin: '0 0 16px 0',
            fontSize: '16px',
            fontFamily: 'PremierLeagueBold, Arial, sans-serif',
            color: textColor,
            fontWeight: 500
          }}
        >
          Captains
        </h3>
        <div
          style={{
            backgroundColor: dataGridBgColor,
            borderRadius: '4px',
            overflow: 'hidden'
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'separate',
              borderSpacing: 0,
              fontSize: '0.875rem'
            }}
          >
            <thead>
              <tr style={{ backgroundColor: headerBgColor }}>
                <th
                  style={{
                    padding: '8px 4px',
                    textAlign: 'center',
                    fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                    fontSize: '0.875rem',
                    color: textColor,
                    fontWeight: 600,
                    borderBottom: `1px solid ${borderColor}`,
                    width: '32px',
                    minWidth: '32px',
                    maxWidth: '32px'
                  }}
                >
                  {' '}
                </th>
                <th
                  style={{
                    padding: '8px 16px',
                    textAlign: 'left',
                    fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                    fontSize: '0.875rem',
                    color: textColor,
                    fontWeight: 600,
                    borderBottom: `1px solid ${borderColor}`
                  }}
                >
                  Player
                </th>
                <th
                  style={{
                    padding: '8px 16px',
                    textAlign: 'left',
                    fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                    fontSize: '0.875rem',
                    color: textColor,
                    fontWeight: 600,
                    borderBottom: `1px solid ${borderColor}`
                  }}
                >
                  Count
                </th>
                <th
                  style={{
                    padding: '8px 16px',
                    textAlign: 'left',
                    fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                    fontSize: '0.875rem',
                    color: textColor,
                    fontWeight: 600,
                    borderBottom: `1px solid ${borderColor}`
                  }}
                >
                  Triple
                </th>
                <th
                  style={{
                    padding: '8px 16px',
                    textAlign: 'left',
                    fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                    fontSize: '0.875rem',
                    color: textColor,
                    fontWeight: 600,
                    borderBottom: `1px solid ${borderColor}`
                  }}
                >
                  %
                </th>
              </tr>
            </thead>
            <tbody>
              {sortedCaptains.map((captain, index) => {
                const percentage = totalTeams ? formatDecimal((captain.count / totalTeams) * 100) : 0
                const rowBg = index % 2 === 0 ? 'transparent' : rowBgColor
                return (
                  <tr
                    key={captain.player.id}
                    style={{
                      backgroundColor: rowBg
                    }}
                  >
                    <td
                      style={{
                        padding: '8px 4px',
                        textAlign: 'center',
                        borderBottom: `1px solid ${borderColor}`,
                        width: '32px',
                        minWidth: '32px',
                        maxWidth: '32px'
                      }}
                    >
                      {shirtImages[captain.player.team] ? (
                        <img
                          src={shirtImages[captain.player.team]}
                          alt='team shirt'
                          style={{
                            width: '24px',
                            height: '24px',
                            objectFit: 'contain',
                            display: 'block',
                            margin: '0 auto'
                          }}
                        />
                      ) : (
                        <div style={{ width: '24px', height: '24px' }} />
                      )}
                    </td>
                    <td
                      style={{
                        padding: '8px 16px',
                        borderBottom: `1px solid ${borderColor}`,
                        fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                        fontSize: '0.875rem',
                        color: textColor
                      }}
                    >
                      {captain.player.web_name}
                    </td>
                    <td
                      style={{
                        padding: '8px 16px',
                        borderBottom: `1px solid ${borderColor}`,
                        fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                        fontSize: '0.875rem',
                        color: textColor
                      }}
                    >
                      {captain.count}
                    </td>
                    <td
                      style={{
                        padding: '8px 16px',
                        borderBottom: `1px solid ${borderColor}`,
                        fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
                        fontSize: '0.875rem',
                        color: textColor
                      }}
                    >
                      {captain.triple}
                    </td>
                    <td
                      style={{
                        padding: '8px 16px',
                        borderBottom: `1px solid ${borderColor}`,
                        fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
                        fontSize: '0.875rem',
                        color: textColor
                      }}
                    >
                      {percentage}%
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div
        style={{
          backgroundColor: paperBgColor,
          borderRadius: '4px',
          padding: '16px',
          boxShadow: paperShadow,
          display: 'flex',
          flexDirection: transferStats ? 'row' : 'column',
          gap: '14px',
          alignItems: 'flex-start'
        }}
      >
        <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
          <h3
            style={{
              margin: '0 0 12px 0',
              fontSize: '16px',
              fontFamily: 'PremierLeagueBold, Arial, sans-serif',
              color: textColor,
              fontWeight: 500
            }}
          >
            Chips
          </h3>
          <div
            style={{
              backgroundColor: dataGridBgColor,
              borderRadius: '4px',
              overflow: 'hidden'
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'separate',
                borderSpacing: 0,
                fontSize: '0.875rem'
              }}
            >
              <thead>
                <tr style={{ backgroundColor: headerBgColor }}>
                  <th
                    style={{
                      padding: '8px 16px',
                      textAlign: 'left',
                      fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                      fontSize: '0.875rem',
                      color: textColor,
                      fontWeight: 600,
                      borderBottom: `1px solid ${borderColor}`
                    }}
                  >
                    Chip
                  </th>
                  <th
                    style={{
                      padding: '8px 16px',
                      textAlign: 'left',
                      fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                      fontSize: '0.875rem',
                      color: textColor,
                      fontWeight: 600,
                      borderBottom: `1px solid ${borderColor}`
                    }}
                  >
                    Count
                  </th>
                  <th
                    style={{
                      padding: '8px 16px',
                      textAlign: 'left',
                      fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                      fontSize: '0.875rem',
                      color: textColor,
                      fontWeight: 600,
                      borderBottom: `1px solid ${borderColor}`
                    }}
                  >
                    %
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedChips.map((chip, index) => {
                  const percentage = totalTeams ? formatDecimal((chip.count / totalTeams) * 100) : 0
                  const rowBg = index % 2 === 0 ? 'transparent' : rowBgColor
                  return (
                    <tr
                      key={chip.chip}
                      style={{
                        backgroundColor: rowBg
                      }}
                    >
                      <td
                        style={{
                          padding: '8px 4px',
                          borderBottom: `1px solid ${borderColor}`,
                          fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                          fontSize: '0.875rem',
                          color: textColor
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {CHIP_ICON[chip.chip] && (
                            <img
                              src={CHIP_ICON[chip.chip]}
                              alt={CHIP_LABEL[chip.chip]}
                              style={{ width: 22, height: 22, objectFit: 'contain', display: 'block' }}
                            />
                          )}
                          {CHIP_LABEL[chip.chip]}
                        </div>
                      </td>
                      <td
                        style={{
                          padding: '8px 16px',
                          borderBottom: `1px solid ${borderColor}`,
                          fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                          fontSize: '0.875rem',
                          color: textColor
                        }}
                      >
                        {chip.count}
                      </td>
                      <td
                        style={{
                          padding: '8px 16px',
                          borderBottom: `1px solid ${borderColor}`,
                          fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
                          fontSize: '0.875rem',
                          color: textColor
                        }}
                      >
                        {percentage}%
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {transferStats && (
          <div style={{ flex: 1, minWidth: 0, width: '100%' }}>
            <h3
              style={{
                margin: '0 0 10px 0',
                fontSize: '16px',
                fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                color: textColor,
                fontWeight: 500
              }}
            >
              Transfers
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                gap: '8px'
              }}
            >
              {[
                {
                  key: 'save',
                  label: 'Save transfer',
                  value: `${transferStats.save_transfer_count} / ${formatDecimal(transferStats.save_transfer_pct)}%`,
                  bg: isDarkMode ? 'rgba(49,175,180,0.2)' : 'rgba(49,175,180,0.2)',
                  border: '1px solid rgba(49,175,180,0.35)'
                },
                {
                  key: 'avgtr',
                  label: 'Avg. Transfers made',
                  value: formatDecimal(transferStats.avg_transfers),
                  bg: isDarkMode ? 'rgba(91,127,209,0.18)' : 'rgba(91,127,209,0.18)',
                  border: '1px solid rgba(91,127,209,0.35)'
                },
                {
                  key: 'pen',
                  label: 'Penalties taken',
                  value: `${transferStats.penalties_count} / ${formatDecimal(transferStats.penalties_pct)}%`,
                  bg: isDarkMode ? 'rgba(180,54,49,0.22)' : 'rgba(180,54,49,0.22)',
                  border: '1px solid rgba(180,54,49,0.35)'
                },
                {
                  key: 'avgpen',
                  label: 'Avg. penalty taken',
                  value:
                    transferStats.penalties_count > 0
                      ? formatDecimal(transferStats.avg_penalty_points)
                      : '—',
                  bg: isDarkMode ? 'rgba(255,183,77,0.18)' : 'rgba(255,183,77,0.22)',
                  border: '1px solid rgba(255,183,77,0.35)'
                }
              ].map((tile) => (
                <div
                  key={tile.key}
                  style={{
                    borderRadius: '12px',
                    padding: '10px 10px 12px',
                    backgroundColor: tile.bg,
                    border: tile.border,
                    boxSizing: 'border-box',
                    minHeight: '86px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div
                    style={{
                      fontSize: '9px',
                      fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: textColor,
                      opacity: 0.85,
                      lineHeight: 1.2
                    }}
                  >
                    {tile.label}
                  </div>
                  <div
                    style={{
                      marginTop: '8px',
                      borderRadius: '999px',
                      padding: '6px 10px',
                      display: 'inline-block',
                      alignSelf: 'flex-start',
                      backgroundColor: isDarkMode ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.75)',
                      fontFamily: 'PremierLeagueBold, Arial, sans-serif',
                      fontSize: '0.8125rem',
                      color: textColor
                    }}
                  >
                    {tile.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          top: '20px',
          left: '20px',
          width: '50px',
          height: '50px',
          borderRadius: '50%',
          backgroundColor: colors.ALMOST_BLACK,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '12px',
          boxSizing: 'border-box',
          opacity: 0.7
        }}
      >
          <img
            src={FPL_CHERMESH_LOGO}
            alt="FPL Chermesh Logo"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              display: 'block'
            }}
          />
      </div>
    </div>
  )
}

export default ExportPreview

