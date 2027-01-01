import * as React from 'react'
import { Box } from '@mui/material'
import { shirtImageSrc } from 'utils/shirtSrc'

const Shirt: React.FC<{ team: number; size: number; goalkeeper?: boolean }> = ({ team, size, goalkeeper = false }) => (
  <Box
    component="img"
    src={shirtImageSrc(team, goalkeeper)}
    alt=""
    sx={{ width: size, height: size, objectFit: 'contain', display: 'block' }}
  />
)

export default Shirt
