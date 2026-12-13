import React from 'react'
import { colors } from 'constants/colors'
import { cardBorder, cardShadow, radius } from 'constants/theme'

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
    fontSize: '0.62rem',
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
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

  return { textColor, border, card, tile, cardHeader, th, td }
}
