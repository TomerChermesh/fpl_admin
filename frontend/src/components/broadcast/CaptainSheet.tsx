import * as React from 'react'
import { Box, Dialog, IconButton, Typography } from '@mui/material'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import type { Captain } from 'types/fpl/elements'
import Shirt from 'components/broadcast/Shirt'
import { FPL_PURPLE, GLASS, captionSx, textShadow } from 'components/broadcast/tokens'
import { pageBackground } from 'constants/theme'

interface Props {
  captain: Captain | null
  pct: number
  totalTeams: number
  rows: { label: string; value: string }[]
  onClose: () => void
}

/** A captain's full numbers in a pop-up, in the same broadcast look as the report */
const CaptainSheet: React.FC<Props> = ({ captain, pct, totalTeams, rows, onClose }) => (
  <Dialog
    open={Boolean(captain)}
    onClose={onClose}
    fullWidth
    maxWidth="xs"
    slotProps={{
      paper: {
        sx: {
          m: 2,
          width: 'calc(100% - 32px)',
          borderRadius: '22px',
          color: '#fff',
          backgroundColor: '#2a9ea4',
          backgroundImage: pageBackground.light,
          boxShadow: '0 24px 60px rgba(0,30,36,0.5)',
        },
      },
    }}
  >
    {captain ? (
      <Box sx={{ position: 'relative', p: 2.25 }}>
        <IconButton aria-label="Close" onClick={onClose} sx={{ position: 'absolute', top: 8, right: 8, color: '#fff' }}>
          <CloseRoundedIcon />
        </IconButton>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, textShadow, pr: 4 }}>
          <Box sx={{ filter: 'drop-shadow(0 10px 18px rgba(0,40,46,.4))', flexShrink: 0 }}>
            <Shirt team={captain.player.team ?? 0} size={84} />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={captionSx}>Captain</Typography>
            <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '1.6rem', lineHeight: 1.05, overflowWrap: 'anywhere' }}>
              {captain.player.web_name}
            </Typography>
            <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '2.6rem', lineHeight: 1 }}>
              {pct.toFixed(1)}
              <Box component="span" sx={{ fontSize: '0.45em' }}>%</Box>
            </Typography>
            <Typography component="div" sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', opacity: 0.9 }}>
              {captain.count} of {totalTeams} managers
              {captain.triple > 0 ? (
                <Box component="span" sx={{ ml: 0.75, px: 0.75, py: '1px', borderRadius: '6px', backgroundColor: FPL_PURPLE }}>
                  TC ×{captain.triple}
                </Box>
              ) : null}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 0.75, mt: 2 }}>
          {rows.map((r) => (
            <Box key={r.label} sx={{ borderRadius: '12px', background: GLASS, px: 1.5, py: 1 }}>
              <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.72rem', opacity: 0.8, lineHeight: 1.25 }}>{r.label}</Typography>
              <Typography sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '1.1rem', lineHeight: 1.2 }}>{r.value}</Typography>
            </Box>
          ))}
        </Box>
      </Box>
    ) : null}
  </Dialog>
)

export default CaptainSheet
