import React from 'react'
import { MenuItem, Select, Typography } from '@mui/material'

export type InsightType = 'preview' | 'summary'

const OPTIONS: { value: InsightType; label: string }[] = [
  { value: 'preview', label: 'Preview' },
  { value: 'summary', label: 'Summary' },
]

interface InsightTypeSelectProps {
  id?: string
  value: InsightType
  onChange: (value: InsightType) => void
}

const InsightTypeSelect: React.FC<InsightTypeSelectProps> = ({ id, value, onChange }) => {
  return (
    <Select
      id={id}
      value={value}
      onChange={e => onChange(e.target.value as InsightType)}
      fullWidth
      size='small'
      sx={{
        '& .MuiSelect-select': {
          fontFamily: 'PremierLeagueRegular',
          fontSize: { xs: '0.75rem', sm: '0.875rem' },
        },
      }}
    >
      {OPTIONS.map(option => (
        <MenuItem key={option.value} value={option.value}>
          <Typography
            sx={{
              fontFamily: 'PremierLeagueRegular',
              fontSize: { xs: '0.75rem', sm: '0.875rem' }
            }}>
            {option.label}
          </Typography>
        </MenuItem>
      ))}
    </Select>
  )
}

export default InsightTypeSelect
