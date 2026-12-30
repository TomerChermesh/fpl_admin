import * as React from 'react'
import { Box, SwipeableDrawer } from '@mui/material'

interface Props {
  open: boolean
  onOpen: () => void
  onClose: () => void
  children: React.ReactNode
}

/** Phone only: the sidebar panel as a bottom sheet over the report. */
const MobileSettingsSheet: React.FC<Props> = ({ open, onOpen, onClose, children }) => (
  <SwipeableDrawer
    anchor='bottom'
    open={open}
    onOpen={onOpen}
    onClose={onClose}
    disableSwipeToOpen
    keepMounted
    slotProps={{
      paper: {
        sx: { borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: '90dvh', bgcolor: 'background.paper' },
      }
    }}
  >
    <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
      <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: 'divider' }} aria-hidden />
    </Box>
    <Box sx={{ overflowY: 'auto', '& > .MuiPaper-root': { boxShadow: 'none', backgroundImage: 'none' } }}>{children}</Box>
  </SwipeableDrawer>
)

export default MobileSettingsSheet
