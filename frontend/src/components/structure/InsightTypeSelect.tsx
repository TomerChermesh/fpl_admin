import React from 'react'
import { MenuItem, Paper, Select, Typography } from '@mui/material'

export type InsightType = 'preview' | 'summary'

const OPTIONS: { value: InsightType; label: string }[] = [
  { value: 'preview', label: 'Preview' },
  { value: 'summary', label: 'Summary' },
]

interface InsightTypeSelectProps {
  value: InsightType
  onChange: (value: InsightType) => void
  isMobile: boolean
}

const InsightTypeSelect: React.FC<InsightTypeSelectProps> = ({ value, onChange, isMobile }) => {
  return (
    <Paper sx={{ p: { xs: 1.5, sm: 2 }, mb: 2 }}>
      <Typography
        variant='subtitle1'
        fontFamily='PremierLeagueBold'
        sx={{ fontSize: { xs: '0.875rem', sm: '1rem' }, mb: 1 }}
      >
        Type
      </Typography>
      <Select
        value={value}
        onChange={e => onChange(e.target.value as InsightType)}
        fullWidth
        size={isMobile ? 'small' : 'medium'}
      >
        {OPTIONS.map(option => (
          <MenuItem key={option.value} value={option.value}>
            <Typography
              fontFamily='PremierLeagueRegular'
              sx={{ fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
            >
              {option.label}
            </Typography>
          </MenuItem>
        ))}
      </Select>
    </Paper>
  )
}

export default InsightTypeSelect
