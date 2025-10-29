import FPL_SCYTHE_LOGO_WHITE from 'assets/images/fpl-scythe-logo-white.png'
import React from 'react'
import { NavigateFunction, useNavigate } from 'react-router-dom'
import { generalRoutes } from 'Routing'
import { redirect } from 'utils/general'

export const Logo: React.FC = () => {
  const navigate: NavigateFunction = useNavigate()

  const onLogoClick = (path: string): void => {
    redirect(navigate, path)
  }

  return (
    <img
      style={ { marginLeft: '-15px', marginRight: '15px',maxWidth: '100%', maxHeight: '100%', cursor: 'pointer' } }
      src={ FPL_SCYTHE_LOGO_WHITE } alt='MAIN ICON' onClick={() => onLogoClick(generalRoutes.ROOT)}/>
  )
}
