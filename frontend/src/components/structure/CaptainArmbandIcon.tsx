import * as React from 'react'

interface Props {
  size?: number
  'aria-hidden'?: boolean
}

/** Football captain's armband: a band around the arm with a C, drawn in the same outline style as the other icons. */
const CaptainArmbandIcon: React.FC<Props> = ({ size = 24, ...rest }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...rest}
  >
    <path d="M4 7.5c0-1 .8-1.8 1.8-1.7C8 6 10 6.3 12 6.3s4-.3 6.2-.5c1-.1 1.8.7 1.8 1.7v9c0 1-.8 1.8-1.8 1.7-2.2-.2-4.2-.5-6.2-.5s-4 .3-6.2.5C4.8 18.3 4 17.5 4 16.5z" />
    <path d="M14 10.2a2.5 2.5 0 1 0 0 3.6" />
  </svg>
)

export default CaptainArmbandIcon
