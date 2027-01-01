import * as React from 'react'
import { Box, Typography } from '@mui/material'
import { GLASS } from 'components/broadcast/tokens'
import { useBroadcastStatic } from 'components/broadcast/BroadcastContext'
import { growSx, riseSx, slideInSx } from 'components/broadcast/motion'

interface Props {
  /** Shirt or illustration on the left */
  lead?: React.ReactNode
  label?: React.ReactNode
  labelColor?: string
  title: React.ReactNode
  sub?: React.ReactNode
  value: React.ReactNode
  valueColor?: string
  valueSub?: React.ReactNode
  /** Put valueSub beside the number instead of under it */
  valueSubInline?: boolean
  /** 0–1: a soft fill behind the strip showing the share */
  fill?: number
  background?: string
  index?: number
  /** How it comes in: slides from the left edge (lists) or rises in place (strips side by side) */
  enter?: 'slide' | 'rise'
  onClick?: () => void
  expanded?: boolean
  children?: React.ReactNode
}

/** A dark see-through lower-third strip: picture, words, one number */
const Strip: React.FC<Props> = ({
  lead,
  label,
  labelColor = '#a6f0f2',
  title,
  sub,
  value,
  valueColor = '#fff',
  valueSub,
  valueSubInline = false,
  fill,
  background = GLASS,
  index = 0,
  enter = 'slide',
  onClick,
  expanded,
  children,
}) => {
  const still = useBroadcastStatic()
  return (
    <Box
      className="broadcast-strip"
      sx={{ borderRadius: '14px', background, color: '#fff', overflow: 'hidden', minWidth: 0, ...(enter === 'rise' ? riseSx(350 + index * 140, still) : slideInSx(350 + index * 140, still)) }}
    >
      <Box
        component={onClick ? 'button' : 'div'}
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        aria-expanded={onClick ? Boolean(expanded) : undefined}
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          width: '100%',
          minHeight: 46,
          py: 0.75,
          pl: 1.25,
          pr: 2,
          border: 0,
          background: 'transparent',
          color: 'inherit',
          textAlign: 'left',
          font: 'inherit',
          cursor: onClick ? 'pointer' : 'default',
        }}
      >
        {fill != null ? (
          <Box
            aria-hidden
            sx={{
              position: 'absolute',
              inset: 0,
              right: 'auto',
              width: `${Math.max(4, Math.min(100, fill * 100))}%`,
              background: 'linear-gradient(90deg, rgba(166,240,242,0.32), rgba(166,240,242,0.04))',
              transformOrigin: 'left',
              ...growSx(750 + index * 140, still),
            }}
          />
        ) : null}
        {lead ? <Box sx={{ position: 'relative', flexShrink: 0, display: 'flex' }}>{lead}</Box> : null}
        <Box sx={{ position: 'relative', flex: 1, minWidth: 0 }}>
          {label ? (
            <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.7rem', letterSpacing: '0.03em', color: labelColor, lineHeight: 1.3 }}>
              {label}
            </Typography>
          ) : null}
          <Typography
            component="div"
            sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.95rem', lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {title}
          </Typography>
          {sub ? (
            <Typography
              component="div"
              sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.75rem', opacity: 0.78, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            >
              {sub}
            </Typography>
          ) : null}
        </Box>
        <Box
          sx={{
            position: 'relative',
            flexShrink: 0,
            alignSelf: 'center',
            // A number with a caption under it: both centred on each other; one column width across strips
            ...(valueSubInline
              ? { display: 'flex', alignItems: 'baseline', gap: 0.75, textAlign: 'right' }
              : { textAlign: valueSub ? 'center' : 'right', minWidth: valueSub ? 52 : undefined }),
          }}
        >
          <Typography component="div" sx={{ fontFamily: 'PremierLeagueHeavy', fontSize: '1.3rem', lineHeight: 1, color: valueColor }}>
            {value}
          </Typography>
          {valueSub ? (
            <Typography
              component="div"
              sx={{
                fontFamily: valueSubInline ? 'PremierLeagueBold' : 'PremierLeagueRegular',
                fontSize: valueSubInline ? '0.8rem' : '0.7rem',
                opacity: 0.78,
                mt: valueSubInline ? 0 : 0.25,
                minWidth: valueSubInline && typeof valueSub === 'string' && valueSub.endsWith('%') ? '3.2em' : undefined,
              }}
            >
              {valueSub}
            </Typography>
          ) : null}
        </Box>
      </Box>
      {expanded && children ? <Box sx={{ px: 1.5, pb: 1.25 }}>{children}</Box> : null}
    </Box>
  )
}

export default Strip
