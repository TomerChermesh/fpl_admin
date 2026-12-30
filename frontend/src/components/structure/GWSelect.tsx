import React from 'react'
import { MenuItem, Select, Typography } from '@mui/material'

interface GWSelectProps {
  id?: string
  gws: number[]
  selectedGW: string
  setSelectedGW: (gw: string) => void
}

const GWSelect: React.FC<GWSelectProps> = ({ id, gws, selectedGW, setSelectedGW }) => {
  return (
    <Select
      id={id}
      value={selectedGW}
      onChange={e => setSelectedGW(e.target.value)}
      fullWidth
      size='small'
      sx={{
        // The chosen item renders inside the field: keep it clear of the arrow
        '& .MuiSelect-select .MuiTypography-root': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
        '& .MuiSelect-select': {
          fontFamily: 'PremierLeagueRegular',
          fontSize: { xs: '0.75rem', sm: '0.875rem' },
        },
      }}
    >
      {gws.map(gw => (
        <MenuItem key={gw} value={gw.toString()}>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueRegular',
              fontSize: { xs: '0.75rem', sm: '0.875rem' }
            }}>
            {gw}
          </Typography>
        </MenuItem>
      ))}
    </Select>
  )
}

export default GWSelect
