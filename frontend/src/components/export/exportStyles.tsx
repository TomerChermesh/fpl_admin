import React from 'react'
import { colors } from 'constants/colors'
import { cardBorder, cardShadow, radius, readableAccent } from 'constants/theme'
import { APP_NAME, APP_URL } from 'constants/brand'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { accentGradient, accentTint } from 'components/structure/StatTile'

const BOLD = 'PremierLeagueBold, Arial, sans-serif'

/** Inline-style mirror of SectionCard / StatTile / table overrides, for the image exports. */
export const exportStyles = (isDarkMode: boolean) => {
  const textColor = isDarkMode ? colors.WHITE : colors.ALMOST_BLACK
  const border = isDarkMode ? cardBorder.dark : cardBorder.light

  const card = (extra?: React.CSSProperties): React.CSSProperties => ({
    backgroundColor: isDarkMode ? colors.ALMOST_BLACK : colors.WHITE,
    borderRadius: radius.card,
    border: `1px solid ${border}`,
    boxShadow: isDarkMode ? cardShadow.dark : cardShadow.light,
    padding: 16,
    boxSizing: 'border-box',
    minWidth: 0,
    ...extra,
  })

  const tile = (extra?: React.CSSProperties): React.CSSProperties => ({
    borderRadius: radius.tile,
    backgroundColor: isDarkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,34,41,0.03)',
    boxShadow: 'none',
    ...extra,
  })

  const cardHeader = (title: React.ReactNode, action?: React.ReactNode) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 12 }}>
      <h3 style={{ margin: 0, fontSize: 14, fontFamily: BOLD, color: textColor, fontWeight: 500, lineHeight: 1.2 }}>
        {title}
      </h3>
      {action}
    </div>
  )

  const th = (extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '5px 8px',
    textAlign: 'left',
    fontFamily: BOLD,
    fontSize: '0.7rem',
    fontWeight: 500,
    color: isDarkMode ? 'rgba(255,255,255,0.6)' : 'rgba(0,34,41,0.6)',
    borderBottom: `1px solid ${border}`,
    whiteSpace: 'nowrap',
    ...extra,
  })

  const td = (isLast: boolean, extra?: React.CSSProperties): React.CSSProperties => ({
    padding: '4px 8px',
    borderBottom: isLast ? 'none' : `1px solid ${border}`,
    fontSize: '0.78rem',
    color: textColor,
    ...extra,
  })

  /** Inline mirror of AccentTile. */
  const accentTile = (
    accent: string,
    children: React.ReactNode,
    extra?: React.CSSProperties,
    tint?: string,
  ) => (
    <div
      style={tile({
        position: 'relative',
        overflow: 'hidden',
        minWidth: 0,
        background: accentGradient(tint ?? accentTint(accent, isDarkMode), isDarkMode),
        border: `1px solid ${border}`,
        ...extra,
      })}
    >
      <div
        style={{
          position: 'absolute',
          top: -18,
          right: -18,
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: accent,
          opacity: isDarkMode ? 0.12 : 0.16,
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 3,
          width: '100%',
          background: `linear-gradient(90deg, ${accent} 0%, transparent 65%)`,
          opacity: 0.7,
        }}
      />
      {children}
    </div>
  )

  /** Inline mirror of CharacterRow (The Sheep, The Gambler, …). */
  const characterRow = ({
    icon,
    label,
    accent,
    title,
    subtitle,
    value,
    valueLabel,
    valueColor,
  }: {
    icon: React.ReactNode
    label: string
    accent: string
    title: React.ReactNode
    subtitle?: React.ReactNode
    value: React.ReactNode
    valueLabel: string
    valueColor?: string
  }) =>
    accentTile(
      accent,
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flexShrink: 0, display: 'flex' }}>{icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: BOLD, fontSize: '0.66rem', color: readableAccent(accent, isDarkMode) }}>
            {label}
          </div>
          <div style={{ fontFamily: BOLD, fontSize: '0.8rem', lineHeight: 1.25, overflowWrap: 'anywhere' }}>
            {title}
          </div>
          {subtitle ? (
            <div style={{ fontSize: '0.64rem', lineHeight: 1.3, opacity: 0.65, overflowWrap: 'anywhere' }}>
              {subtitle}
            </div>
          ) : null}
        </div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{ fontFamily: BOLD, fontSize: '1.2rem', lineHeight: 1, color: valueColor }}>{value}</div>
          <div style={{ fontSize: '0.55rem', opacity: 0.65 }}>{valueLabel}</div>
        </div>
      </div>,
      { padding: '8px 10px' },
    )

  /** Full-strength logo in the dark circle used across the exports. */
  const logoMark = (size: number) => (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: colors.ALMOST_BLACK,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: Math.round(size * 0.2),
        boxSizing: 'border-box',
        flexShrink: 0,
      }}
    >
      <img src={FPL_CHERMESH_LOGO} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
    </div>
  )

  /** Page header: league name and what the image shows on the left, the app's mark on the right. */
  const pageHeader = (leagueName: string, subtitle: string) => (
    <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24 }}>
      <div style={{ minWidth: 0 }}>
        <h1 style={{ margin: 0, fontSize: 32, fontFamily: BOLD, color: textColor, lineHeight: 1.15 }}>{leagueName}</h1>
        <h2 style={{ margin: '6px 0 0', fontSize: 18, fontFamily: 'PremierLeagueRegular, Arial, sans-serif', color: textColor, fontWeight: 'normal' }}>
          {subtitle}
        </h2>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
        <span style={{ fontFamily: BOLD, fontSize: 20, color: textColor }}>{APP_NAME}</span>
        {logoMark(56)}
      </div>
    </div>
  )

  /** Address at the bottom of every export, so people who see a shared image can find the app. */
  const signature = (
    <div style={{ marginTop: 20, textAlign: 'right', fontFamily: BOLD, fontSize: 16, color: textColor }}>
      {APP_URL}
    </div>
  )

  return { textColor, border, card, tile, cardHeader, th, td, accentTile, characterRow, pageHeader, signature }
}
