import * as React from 'react'
import { Box, IconButton, Popover, Switch, Tooltip, Typography, useTheme } from '@mui/material'
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import { colors } from 'constants/colors'
import { useDeadlineReminder } from 'utils/useDeadlineReminder'

const STATUS_TEXT: Record<string, string> = {
  'needs-install': 'On iPhone, add FPL Admin to your Home Screen first (Share, then Add to Home Screen), then turn this on from there.',
  blocked: 'Notifications are blocked for this site. Allow them in your browser or phone settings, then come back.',
  unsupported: "This browser can't show notifications from websites.",
}

const ERROR_TEXT: Record<string, string> = {
  server: "Reminders aren't available right now. Try again later.",
  denied: 'Notifications were blocked. Allow them in your browser or phone settings to get the reminder.',
  failed: "Couldn't change the reminder. Try again.",
}

/** Small bell in the header: shows whether the deadline reminder is on, and opens a switch for it. */
const NotificationBell: React.FC = () => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const { support, enabled, busy, error, turnOn, turnOff } = useDeadlineReminder()
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null)

  const canToggle = support === 'ready' || (support === 'blocked' && enabled)
  const label = enabled ? 'Deadline reminder is on' : 'Deadline reminder is off'
  const Icon = enabled ? NotificationsActiveIcon : NotificationsNoneIcon

  return (
    <>
      <Tooltip title={label}>
        <IconButton
          aria-label={`${label}. Change`}
          aria-haspopup='dialog'
          onClick={(e) => setAnchor(e.currentTarget)}
          size='small'
          sx={{ color: enabled ? colors.MOONSTONE : 'rgba(255,255,255,0.85)' }}
        >
          <Icon fontSize='small' />
        </IconButton>
      </Tooltip>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { mt: 1, p: 2, width: 300, maxWidth: 'calc(100vw - 24px)', borderRadius: 2 } } }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Typography component='h2' fontFamily='PremierLeagueBold' sx={{ fontSize: '1rem' }}>
            Deadline reminder
          </Typography>
          <Switch
            checked={enabled}
            disabled={busy || !canToggle}
            onChange={(_, on) => (on ? turnOn() : turnOff())}
            inputProps={{ 'aria-label': 'Deadline reminder' }}
            sx={{
              '& .MuiSwitch-switchBase.Mui-checked': { color: isDark ? colors.MOONSTONE : colors.RICH_BLACK },
              '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                backgroundColor: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
              },
            }}
          />
        </Box>
        <Typography fontFamily='PremierLeagueRegular' sx={{ mt: 1, fontSize: '0.875rem', color: 'text.secondary', lineHeight: 1.5 }}>
          A notification on this device one hour after each gameweek deadline, when everyone's teams are locked.
        </Typography>
        {support !== 'ready' && STATUS_TEXT[support] && (
          <Typography fontFamily='PremierLeagueRegular' sx={{ mt: 1.5, fontSize: '0.85rem', lineHeight: 1.5 }}>
            {STATUS_TEXT[support]}
          </Typography>
        )}
        {error && (
          <Typography role='alert' fontFamily='PremierLeagueBold' sx={{ mt: 1.5, fontSize: '0.85rem', color: 'error.main' }}>
            {ERROR_TEXT[error]}
          </Typography>
        )}
      </Popover>
    </>
  )
}

export default NotificationBell
