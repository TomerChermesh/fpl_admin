import React, { ReactElement } from 'react'

interface layoutProps {
  children: ReactElement<any, any>
}

const Layout: React.FC<layoutProps> = ({ children }) => {
  return (
    <>
      <div className='main-layout' >
        { children }
      </div>
    </>
  )
}

export default Layout
