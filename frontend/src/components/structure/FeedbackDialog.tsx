import * as React from 'react'
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, Typography, useTheme } from '@mui/material'
import CheckCircleOutlineIcon from 'components/icons/CheckCircleOutlineIcon'
import { sendFeedback } from 'api/feedback'
import { colors } from 'constants/colors'

type Status = 'idle' | 'sending' | 'sent' | 'error' | 'too_many'

interface FeedbackDialogProps {
  open: boolean
  onClose: () => void
  /** The league and gameweek on screen, sent along so a note about a wrong number has context */
  leagueId?: number | null
  gw?: number | null
}

const MAX_MESSAGE = 1000

/** A short note about FPL Admin: a bug, a wrong number or an idea. Stored without name or contact details. */
const FeedbackDialog: React.FC<FeedbackDialogProps> = ({ open, onClose, leagueId = null, gw = null }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const [message, setMessage] = React.useState('')
  const [website, setWebsite] = React.useState('')
  const [status, setStatus] = React.useState<Status>('idle')

  const close = () => {
    if (status === 'sending') return
    // Start fresh next time once a note went through; keep an unsent draft
    if (status === 'sent') setStatus('idle')
    onClose()
  }

  const send = async (event: React.FormEvent) => {
    event.preventDefault()
    setStatus('sending')
    const result = await sendFeedback({ message, league_id: leagueId, gw, website })
    if (result === 'sent') setMessage('')
    setStatus(result)
  }

  const fontSx = { fontFamily: 'PremierLeagueRegular' }

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth='xs'>
      <DialogTitle sx={{ fontFamily: 'PremierLeagueBold', pb: 1 }}>Send feedback</DialogTitle>
      {status === 'sent' ? (
        <>
          <DialogContent>
            <Box role='status' sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <CheckCircleOutlineIcon sx={{ color: colors.MOONSTONE }} />
              <Typography sx={fontSx}>Thanks, your note was sent.</Typography>
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={close} sx={{ textTransform: 'none' }}>
              Close
            </Button>
          </DialogActions>
        </>
      ) : (
        <Box component='form' onSubmit={(event: React.FormEvent) => void send(event)}>
          <DialogContent sx={{ pt: 0 }}>
            <Typography sx={{ ...fontSx, fontSize: '0.9rem', color: 'text.secondary', mb: 1.5 }}>
              Found a bug, a number that looks wrong, or have an idea? Write it here.
            </Typography>
            <TextField
              autoFocus
              multiline
              minRows={4}
              fullWidth
              required
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder='What should change?'
              slotProps={{
                input: { sx: fontSx },
                htmlInput: { maxLength: MAX_MESSAGE, 'aria-label': 'Your feedback' }
              }} />
            {/* Left empty by people; bots fill it in */}
            <input
              type='text'
              name='website'
              tabIndex={-1}
              autoComplete='off'
              aria-hidden
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              style={{ display: 'none' }}
            />
            <Typography sx={{ ...fontSx, mt: 1, fontSize: '0.8rem', color: 'text.secondary' }}>
              Notes are stored without your name or contact details.
            </Typography>
            {(status === 'error' || status === 'too_many') && (
              <Typography role='alert' sx={{ ...fontSx, mt: 1, fontSize: '0.85rem', color: 'error.main' }}>
                {status === 'too_many'
                  ? 'That’s a lot of notes from this device today. Try again tomorrow.'
                  : 'Couldn’t send your note. Check your connection and try again.'}
              </Typography>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={close} disabled={status === 'sending'} sx={{ textTransform: 'none' }}>
              Cancel
            </Button>
            <Button
              type='submit'
              variant='contained'
              disabled={status === 'sending' || !message.trim()}
              sx={{
                textTransform: 'none',
                fontFamily: 'PremierLeagueBold',
                bgcolor: isDark ? colors.MOONSTONE : colors.RICH_BLACK,
                color: isDark ? colors.ALMOST_BLACK : colors.WHITE,
                '&:hover': { bgcolor: isDark ? '#3fc2c7' : colors.ALMOST_BLACK },
              }}
            >
              {status === 'sending' ? 'Sending…' : 'Send feedback'}
            </Button>
          </DialogActions>
        </Box>
      )}
    </Dialog>
  )
}

export default FeedbackDialog
