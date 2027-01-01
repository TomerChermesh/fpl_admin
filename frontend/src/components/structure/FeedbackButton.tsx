import * as React from 'react'
import { Button, useTheme } from '@mui/material'
import ChatBubbleOutlineIcon from 'components/icons/ChatBubbleOutlineIcon'
import FeedbackDialog from './FeedbackDialog'
import { colors } from 'constants/colors'

interface FeedbackButtonProps {
  leagueId?: number | null
  gw?: number | null
  /** Draw your own trigger (the settings panel's tiles); the dialog stays the same */
  renderTrigger?: (open: () => void) => React.ReactNode
}

/** Sidebar button that opens the feedback form, styled like the other outlined sidebar buttons */
const FeedbackButton: React.FC<FeedbackButtonProps> = ({ leagueId, gw, renderTrigger }) => {
  const theme = useTheme()
  const isDark = theme.palette.mode === 'dark'
  const [open, setOpen] = React.useState(false)

  return (
    <>
      {renderTrigger ? renderTrigger(() => setOpen(true)) : (
      <Button
        variant='outlined'
        fullWidth
        onClick={() => setOpen(true)}
        startIcon={<ChatBubbleOutlineIcon />}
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
        Send feedback
      </Button>
      )}
      <FeedbackDialog open={open} onClose={() => setOpen(false)} leagueId={leagueId} gw={gw} />
    </>
  )
}

export default FeedbackButton
