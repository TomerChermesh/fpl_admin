import * as React from 'react'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Switch, Typography } from '@mui/material'
import type { NotificationTopic } from 'utils/useGameweekNotifications'
import type { NotificationTopics } from 'api/notifications'
import type { PushSupport } from 'utils/pushSupport'
import { MINT } from 'components/broadcast/tokens'

const STATUS_TEXT: Partial<Record<PushSupport, string>> = {
  'needs-install': 'On iPhone, add FPL Admin to your Home Screen first (Share, then Add to Home Screen), then turn these on from there.',
  blocked: 'Notifications are blocked for this site. Allow them in your browser or phone settings, then come back.',
  unsupported: "This browser can't show notifications from websites.",
}

const ERROR_TEXT: Record<string, string> = {
  server: "Notifications aren't available right now. Try again later.",
  denied: 'Notifications were blocked. Allow them in your browser or phone settings to get them.',
  failed: "Couldn't change notifications. Try again.",
}

const ROWS: { topic: NotificationTopic; title: string; text: string }[] = [
  { topic: 'deadline', title: 'Teams locked', text: "An hour after each deadline, when everyone's captains, chips and transfers are public." },
  { topic: 'results', title: 'Gameweek done', text: 'When every game of the gameweek is played and the points are in.' },
]

interface Props {
  open: boolean
  onClose: () => void
  support: PushSupport
  topics: NotificationTopics
  busy: boolean
  error: string | null
  setTopic: (topic: NotificationTopic, on: boolean) => void
}

/** The two gameweek notifications, each with its own switch */
const NotificationsDialog: React.FC<Props> = ({ open, onClose, support, topics, busy, error, setTopic }) => {
  const anyOn = topics.deadline || topics.results
  const canToggle = support === 'ready' || (support === 'blocked' && anyOn)
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth='xs'>
      <DialogTitle sx={{ fontFamily: 'PremierLeagueBold', pb: 0.5 }}>Notifications</DialogTitle>
      <DialogContent>
        <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.85rem', color: 'text.secondary', mb: 1 }}>
          Sent to this device. Nothing about your team is kept with them.
        </Typography>
        {ROWS.map(({ topic, title, text }) => (
          <Box key={topic} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.25, borderTop: '1px solid', borderColor: 'divider', '&:first-of-type': { borderTop: 0 } }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.95rem' }}>{title}</Typography>
              <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.82rem', color: 'text.secondary', lineHeight: 1.45 }}>{text}</Typography>
            </Box>
            <Switch
              checked={topics[topic]}
              disabled={busy || !canToggle}
              onChange={(_, on) => setTopic(topic, on)}
              slotProps={{ input: { 'aria-label': title } }}
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#0b3a40' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: MINT, opacity: 1 },
              }}
            />
          </Box>
        ))}
        {support !== 'ready' && STATUS_TEXT[support] && (
          <Typography sx={{ fontFamily: 'PremierLeagueRegular', mt: 1, fontSize: '0.85rem', lineHeight: 1.5 }}>{STATUS_TEXT[support]}</Typography>
        )}
        {error && (
          <Typography role='alert' sx={{ fontFamily: 'PremierLeagueBold', mt: 1, fontSize: '0.85rem', color: 'error.main' }}>
            {ERROR_TEXT[error]}
          </Typography>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: 'none', fontFamily: 'PremierLeagueBold' }}>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default NotificationsDialog
