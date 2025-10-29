import { createTheme, Theme } from '@mui/material/styles'
import LockOutlinedIcon from '@mui/icons-material/LockOutlined'
import { colors } from 'constants/colors'
import React from 'react'

export const DARK_THEME: Theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: colors.RICH_BLACK,
    }
  }
})

export const LIGHT_THEME: Theme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: colors.MOONSTONE,
    }
  }
})

export const icons: { [key: Uppercase<string>]: JSX.Element } = {
  LOCK: <LockOutlinedIcon/>
}
