import React from 'react'
import { Link } from 'react-router-dom'
import pageNotFound from 'assets/images/404-page.png'

const PageNotFound: React.FC = () => {
  return (
    <div style={{ textAlign: 'center' }}>
      <img style={{ maxWidth: '90vw' }} src={pageNotFound} alt={'Page Not Found - 404'} />
      <p>
        <Link to="/">Go to Home </Link>
      </p>
    </div>
  )
}

export default PageNotFound
