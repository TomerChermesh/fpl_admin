import * as React from 'react'
import { BottomNavigation, BottomNavigationAction, Paper, useTheme } from '@mui/material'
import type { IconType } from 'react-icons'
import { TbArrowsExchange, TbCards, TbFlame, TbShirtSport } from 'react-icons/tb'
import CaptainArmbandIcon from 'components/structure/CaptainArmbandIcon'
import { colors } from 'constants/colors'

export type MobileTab = 'captains' | 'chips' | 'transfers' | 'template' | 'interest'

export const MOBILE_TABS: { value: MobileTab; label: string; icon: IconType | React.FC<{ size?: number; 'aria-hidden'?: boolean }> }[] = [
  { value: 'captains', label: 'Captains', icon: CaptainArmbandIcon },
  { value: 'chips', label: 'Chips', icon: TbCards },
  { value: 'transfers', label: 'Transfers', icon: TbArrowsExchange },
  { value: 'template', label: 'Template', icon: TbShirtSport },
  { value: 'interest', label: 'Interest', icon: TbFlame },
]

export const MOBILE_TAB_BAR_HEIGHT = 56

/** The footer is fixed to the bottom; the tab bar sits right on top of it. */
const useFooterHeight = (): number => {
  const [height, setHeight] = React.useState(0)
  React.useEffect(() => {
    const footer = document.querySelector('footer')
    if (!footer) return
    const update = () => setHeight(footer.getBoundingClientRect().height)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(footer)
    return () => observer.disconnect()
  }, [])
  return height
}

interface Props {
  value: MobileTab
  onChange: (tab: MobileTab) => void
}

const MobileTabBar: React.FC<Props> = ({ value, onChange }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const footerHeight = useFooterHeight()
  const active = isDark ? colors.MOONSTONE : colors.RICH_BLACK

  return (
    <Paper
      component='nav'
      aria-label='Report sections'
      square
      elevation={6}
      sx={{ position: 'fixed', left: 0, right: 0, bottom: footerHeight, zIndex: 1001, pb: 'max(env(safe-area-inset-bottom), 8px)' }}
    >
      <BottomNavigation
        showLabels
        value={value}
        onChange={(_, tab: MobileTab) => onChange(tab)}
        sx={{ height: MOBILE_TAB_BAR_HEIGHT, bgcolor: 'background.paper' }}
      >
        {MOBILE_TABS.map(({ value: tab, label, icon: Icon }) => (
          <BottomNavigationAction
            key={tab}
            value={tab}
            label={label}
            icon={<Icon size={22} aria-hidden />}
            sx={{
              minWidth: 0,
              px: 0.5,
              color: 'text.secondary',
              '& .MuiBottomNavigationAction-label': { fontFamily: 'PremierLeagueBold', fontSize: '0.7rem' },
              '& .MuiBottomNavigationAction-label.Mui-selected': { fontSize: '0.7rem' },
              '&.Mui-selected': { color: active },
            }}
          />
        ))}
      </BottomNavigation>
    </Paper>
  )
}

export default MobileTabBar
