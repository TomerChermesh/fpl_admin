import React from 'react'
import { ThemeProvider } from '@mui/material'
import { colors } from 'constants/colors'
import { DARK_THEME, LIGHT_THEME, pageBackground } from 'constants/theme'
import { APP_NAME, APP_URL } from 'constants/brand'
import FPL_CHERMESH_LOGO from 'assets/images/fpl-chermesh-logo.png'
import { BroadcastStaticContext } from 'components/broadcast/BroadcastContext'
import { broadcastVars, textShadow } from 'components/broadcast/tokens'

interface Props {
  id: string
  leagueName: string
  subtitle: string
  isDarkMode: boolean
  children: React.ReactNode
}

/** The export image: the same broadcast sections as the app, on the pitch background, with every animation at its last frame. */
const ExportShell: React.FC<Props> = ({ id, leagueName, subtitle, isDarkMode, children }) => (
  <ThemeProvider theme={isDarkMode ? DARK_THEME : LIGHT_THEME}>
    <BroadcastStaticContext.Provider value={true}>
      <style>{`#${id} *, #${id} *::before, #${id} *::after { animation: none !important; transition: none !important; }`}</style>
      <div
        id={id}
        style={{
          width: 1100,
          boxSizing: 'border-box',
          padding: '36px 40px 32px',
          backgroundColor: isDarkMode ? colors.RICH_BLACK : colors.MOONSTONE,
          backgroundImage: isDarkMode ? pageBackground.dark : pageBackground.light,
          color: '#fff',
          fontFamily: 'PremierLeagueRegular, Arial, sans-serif',
          ...(broadcastVars(isDarkMode) as React.CSSProperties),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, marginBottom: 28, textShadow }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: 14, letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.8 }}>
              {subtitle}
            </div>
            <div style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: 40, lineHeight: 1.1, marginTop: 4 }}>{leagueName}</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <span style={{ fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: 20 }}>{APP_NAME}</span>
            <div style={{ width: 56, height: 56, borderRadius: '50%', backgroundColor: colors.ALMOST_BLACK, padding: 11, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img src={FPL_CHERMESH_LOGO} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            </div>
          </div>
        </div>
        {children}
        <div style={{ marginTop: 24, textAlign: 'right', fontFamily: 'PremierLeagueBold, Arial, sans-serif', fontSize: 16, textShadow }}>{APP_URL}</div>
      </div>
    </BroadcastStaticContext.Provider>
  </ThemeProvider>
)

export default ExportShell
