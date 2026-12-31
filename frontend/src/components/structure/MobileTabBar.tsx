import * as React from 'react'
import { BottomNavigation, BottomNavigationAction, Paper, useTheme } from '@mui/material'
import { AwardIcon, CaptainIcon, ChipIcon, FPL_CAPTAIN_PURPLE, InterestIcon, PodiumIcon, TemplateIcon, TransferIcon, type AppIconProps } from 'components/structure/AppIcons'
import { colors } from 'constants/colors'

export type MobileTab = 'captains' | 'chips' | 'transfers' | 'template' | 'interest'
/** Summary (finished gameweek) tabs */
export type SummaryTab = 'captains' | 'scores' | 'awards' | 'template'
export type AnyTab = MobileTab | SummaryTab

export interface TabDef<T extends string = AnyTab> {
  value: T
  label: string
  icon: React.FC<AppIconProps & { fill?: string }>
}

export const MOBILE_TABS: TabDef<MobileTab>[] = [
  { value: 'captains', label: 'Captains', icon: CaptainIcon },
  { value: 'chips', label: 'Chips', icon: ChipIcon },
  { value: 'transfers', label: 'Transfers', icon: TransferIcon },
  { value: 'template', label: 'Template', icon: TemplateIcon },
  { value: 'interest', label: 'Interest', icon: InterestIcon },
]

export const SUMMARY_TABS: TabDef<SummaryTab>[] = [
  { value: 'captains', label: 'Captains', icon: CaptainIcon },
  { value: 'scores', label: 'Scores', icon: PodiumIcon },
  { value: 'awards', label: 'Awards', icon: AwardIcon },
  { value: 'template', label: 'Template', icon: TemplateIcon },
]

export const MOBILE_TAB_BAR_HEIGHT = 52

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
  value: AnyTab
  onChange: (tab: AnyTab) => void
  tabs?: TabDef[]
}

const MobileTabBar: React.FC<Props> = ({ value, onChange, tabs = MOBILE_TABS }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const footerHeight = useFooterHeight()
  // Dark mode: white when open, dimmed white when not
  const active = isDark ? '#fff' : colors.RICH_BLACK
  const idle = isDark ? 'rgba(255,255,255,0.6)' : '#9aaaad'

  return (
    <Paper
      component='nav'
      aria-label='Report sections'
      square
      elevation={6}
      sx={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: footerHeight,
        zIndex: 1001,
        // Sit just above the home bar: use most of the safe area, not all of it
        pb: 'max(calc(env(safe-area-inset-bottom) - 18px), 6px)',
      }}
    >
      <BottomNavigation
        showLabels
        value={value}
        onChange={(_, tab: AnyTab) => onChange(tab)}
        // Keep the five tabs together instead of spread edge to edge
        sx={{ height: MOBILE_TAB_BAR_HEIGHT, bgcolor: 'background.paper', maxWidth: tabs.length * 66, mx: 'auto' }}
      >
        {tabs.map(({ value: tab, label, icon: Icon }) => (
          <BottomNavigationAction
            key={tab}
            value={tab}
            label={label}
            icon={
              <Icon
                size={24}
                aria-hidden
                cut={theme.palette.background.paper}
                // Captains keeps the pitch's purple C when it is the open tab
                fill={tab === 'captains' && value === tab && !isDark ? FPL_CAPTAIN_PURPLE : undefined}
              />
            }
            sx={{
              minWidth: 0,
              px: 0.5,
              color: idle,
              gap: '3px',
              // Same box for every icon so icons and labels line up
              '& svg': { display: 'block', flexShrink: 0 },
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
