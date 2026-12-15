import React from 'react'
import { Box, ButtonBase, Typography } from '@mui/material'
import { keyframes } from '@mui/system'

const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/tomerchermesh'

const steam = keyframes`
  0% { transform: translateY(0); opacity: 0; }
  30% { opacity: 0.9; }
  100% { transform: translateY(-5px); opacity: 0; }
`

const CoffeeCup: React.FC = () => (
  <Box component='svg' viewBox='0 0 28 28' sx={{ width: 26, height: 26, flexShrink: 0, overflow: 'visible' }} aria-hidden>
    <g className='steam' stroke='#6F4E37' strokeWidth='1.6' strokeLinecap='round' fill='none'>
      <path d='M10 7c-1-1.5 1-2.5 0-4' />
      <path d='M14 7c-1-1.5 1-2.5 0-4' />
      <path d='M18 7c-1-1.5 1-2.5 0-4' />
    </g>
    <path d='M5 10h18l-1.6 11.2A3 3 0 0 1 18.4 24H9.6a3 3 0 0 1-3-2.8L5 10z' fill='#fff' stroke='#1a1408' strokeWidth='1.4' />
    <path d='M6.2 14h15.6l-.9 6.6a2 2 0 0 1-2 1.7H9.1a2 2 0 0 1-2-1.7L6.2 14z' fill='#8B5A2B' />
    <path d='M22.6 12.5h1.4a2.5 2.5 0 0 1 0 5h-2' fill='none' stroke='#1a1408' strokeWidth='1.4' />
    <rect x='4' y='8.6' width='20' height='2' rx='1' fill='#1a1408' />
  </Box>
)

const BuyMeCoffeeButton: React.FC = () => (
  <ButtonBase
    component='a'
    href={BUY_ME_A_COFFEE_URL}
    target='_blank'
    rel='noopener noreferrer'
    sx={{
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      px: 1.5,
      py: 1,
      borderRadius: 2.5,
      bgcolor: '#FFDD00',
      color: '#1a1408',
      textAlign: 'left',
      boxShadow: '0 2px 0 #C9AE00',
      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      '& .steam path': { opacity: 0 },
      '&:hover': { transform: 'translateY(-1px)', boxShadow: '0 4px 10px rgba(201,174,0,0.45)' },
      '&:hover .steam path': { animation: `${steam} 1.4s ease-out infinite` },
      '&:hover .steam path:nth-of-type(2)': { animationDelay: '0.25s' },
      '&:hover .steam path:nth-of-type(3)': { animationDelay: '0.5s' },
      '&:active': { transform: 'translateY(1px)', boxShadow: '0 1px 0 #C9AE00' },
    }}
  >
    <CoffeeCup />
    <Box sx={{ minWidth: 0 }}>
      <Typography sx={{ fontFamily: 'PremierLeagueBold', fontSize: '0.85rem', lineHeight: 1.15 }}>Buy me a coffee</Typography>
      <Typography sx={{ fontFamily: 'PremierLeagueRegular', fontSize: '0.68rem', lineHeight: 1.2, opacity: 0.75 }}>
        Fuel the next feature
      </Typography>
    </Box>
  </ButtonBase>
)

export default BuyMeCoffeeButton
