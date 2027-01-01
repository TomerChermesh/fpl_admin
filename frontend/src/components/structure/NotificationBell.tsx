import * as React from 'react'
import { Box, ButtonBase } from '@mui/material'
import { NotificationsIcon } from 'components/structure/AppIcons'
import NotificationsDialog from './NotificationsDialog'
import { useGameweekNotifications } from 'utils/useGameweekNotifications'
import { MINT } from 'components/broadcast/tokens'

/** Bell beside the light/dark switch: opens the two gameweek notifications. A mint dot when any is on. */
const NotificationBell: React.FC = () => {
  const notifications = useGameweekNotifications()
  const [open, setOpen] = React.useState(false)
  const on = notifications.topics.deadline || notifications.topics.results
  return (
    <>
      <ButtonBase
        onClick={() => setOpen(true)}
        aria-label={`Notifications ${on ? 'on' : 'off'}. Change`}
        aria-haspopup='dialog'
        sx={{
          position: 'relative',
          width: 34,
          height: 34,
          borderRadius: '50%',
          bgcolor: on ? MINT : 'rgba(255,255,255,0.12)',
          color: on ? '#0b3a40' : '#fff',
          transition: 'background-color .2s',
          '&:hover': { bgcolor: on ? MINT : 'rgba(255,255,255,0.2)' },
        }}
      >
        <NotificationsIcon size={20} cut={on ? MINT : '#0b3a40'} />
        {on && (
          <Box
            sx={{ position: 'absolute', top: 5, right: 6, width: 8, height: 8, borderRadius: '50%', bgcolor: '#0b3a40', border: `1.5px solid ${MINT}` }}
          />
        )}
      </ButtonBase>
      <NotificationsDialog open={open} onClose={() => setOpen(false)} {...notifications} />
    </>
  )
}

export default NotificationBell
