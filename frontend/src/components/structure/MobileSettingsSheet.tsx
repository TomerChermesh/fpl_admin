import * as React from 'react'
import { Box, SwipeableDrawer, useTheme } from '@mui/material'
import { pageBackground } from 'constants/theme'

interface Props {
  open: boolean
  onOpen: () => void
  onClose: () => void
  children: React.ReactNode
}

/** Phone only: the sidebar panel as a bottom sheet over the report. */
const MobileSettingsSheet: React.FC<Props> = ({ open, onOpen, onClose, children }) => {
  const isDark = useTheme().palette.mode === 'dark'
  return (
  <SwipeableDrawer
    anchor='bottom'
    open={open}
    onOpen={onOpen}
    onClose={onClose}
    disableSwipeToOpen
    keepMounted
    slotProps={{
      paper: {
        // The same pitch as the page, so the settings look identical in the sheet
        sx: { borderTopLeftRadius: 22, borderTopRightRadius: 22, maxHeight: '92dvh', bgcolor: 'background.default', backgroundImage: isDark ? pageBackground.dark : pageBackground.light },
      }
    }}
  >
    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
      <Box sx={{ width: 40, height: 5, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.6)' }} aria-hidden />
    </Box>
    <Box sx={{ overflowY: 'auto', px: 2, pt: 1.5, pb: 'calc(16px + env(safe-area-inset-bottom))' }}>{children}</Box>
  </SwipeableDrawer>
  )
}

export default MobileSettingsSheet
