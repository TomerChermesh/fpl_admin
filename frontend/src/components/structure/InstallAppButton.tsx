import * as React from 'react'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography, useTheme } from '@mui/material'
import { AddBoxOutlined as AddBoxOutlinedIcon, InstallMobile as InstallMobileIcon, IosShare as IosShareIcon } from '@mui/icons-material'
import { colors } from 'constants/colors'
import { APP_URL } from 'constants/brand'
import { useInstall } from 'utils/useInstall'

const Step: React.FC<{ icon: React.ReactNode; children: React.ReactNode }> = ({ icon, children }) => (
  <Box component='li' sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
    <Box
      sx={{
        width: 40,
        height: 40,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        color: colors.MOONSTONE,
      }}
    >
      {icon}
    </Box>
    <Typography
      sx={{
        fontFamily: 'PremierLeagueRegular',
        fontSize: '0.95rem'
      }}>
      {children}
    </Typography>
  </Box>
)

/**
 * Puts FPL Admin on the home screen. Chrome and Edge get their own install prompt;
 * iPhone gets the two Safari steps, since iOS has no install button a page can press.
 * Hidden once installed and on browsers that can't install.
 */
const InstallAppButton: React.FC<{ renderTrigger?: (install: () => void) => React.ReactNode }> = ({ renderTrigger }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const { mode, canInstall, promptInstall } = useInstall()
  const [steps, setSteps] = React.useState(false)
  if (!canInstall) return null

  const install = () => (mode === 'prompt' ? void promptInstall() : setSteps(true))
  return (
    <>
      {renderTrigger ? renderTrigger(install) : (
      <Button
        variant='outlined'
        fullWidth
        onClick={install}
        startIcon={<InstallMobileIcon />}
        sx={{
          fontFamily: 'PremierLeagueBold',
          textTransform: 'none',
          fontSize: '0.9rem',
          py: 1,
          mb: 1.5,
          color: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
          borderColor: isDark ? 'rgba(49,175,180,0.5)' : 'rgba(0,51,58,0.35)',
          '&:hover': {
            borderColor: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
            backgroundColor: isDark ? 'rgba(49,175,180,0.08)' : 'rgba(0,51,58,0.04)',
          },
        }}
      >
        Add to home screen
      </Button>
      )}

      <Dialog open={steps} onClose={() => setSteps(false)} fullWidth maxWidth='xs'>
        <DialogTitle sx={{ fontFamily: 'PremierLeagueBold', pb: 1 }}>FPL Admin on your home screen</DialogTitle>
        <DialogContent>
          <Box component='ol' sx={{ m: 0, p: 0, display: 'grid', gap: 1.5 }}>
            <Step icon={<IosShareIcon />}>Tap the Share button in Safari&rsquo;s toolbar</Step>
            <Step icon={<AddBoxOutlinedIcon />}>Scroll down and choose Add to Home Screen</Step>
          </Box>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueRegular',
              mt: 2,
              fontSize: '0.8rem',
              color: 'text.secondary'
            }}>
            Don&rsquo;t see it? Open {APP_URL} in Safari and try again.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setSteps(false)} sx={{ textTransform: 'none', fontFamily: 'PremierLeagueBold' }}>
            Got it
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default InstallAppButton
