import Home from 'components/screens/Home'
import PageNotFound from 'components/screens/PageNotFound'
import SignInSide from 'components/screens/SignInSide'
import React from 'react'
import { Route, Routes } from 'react-router-dom'

export const generalRoutes = {
  ROOT: '/',
  HOME: '/home',
}

export const Routing: React.FC = () => {
  return (
    <Routes>
      <Route path={generalRoutes.ROOT} element={<SignInSide />} />
      <Route path={generalRoutes.HOME} element={<Home />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  )
}
