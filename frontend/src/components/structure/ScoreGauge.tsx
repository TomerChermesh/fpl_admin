import React from 'react'

interface Props {
  score: number
  color: string
}

const VW = 300
const cy = 108
const r  = 94
const sw = 11

const ScoreGauge: React.FC<Props> = ({ score, color }) => {
  const circ = Math.PI * r
  const dash = Math.min(1, score / 100) * circ

  return (
    <svg
      width="100%"
      viewBox={`0 0 ${VW} ${cy - 2}`}
      preserveAspectRatio="xMidYMid meet"
      style={{ display: 'block' }}
    >
      <path
        d={`M ${VW / 2 - r} ${cy} A ${r} ${r} 0 0 1 ${VW / 2 + r} ${cy}`}
        fill="none"
        stroke="rgba(128,128,128,0.15)"
        strokeWidth={sw}
        strokeLinecap="round"
      />
      <path
        d={`M ${VW / 2 - r} ${cy} A ${r} ${r} 0 0 1 ${VW / 2 + r} ${cy}`}
        fill="none"
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ * 2}`}
        style={{ transition: 'stroke-dasharray 1s cubic-bezier(.4,0,.2,1)' }}
      />
    </svg>
  )
}

export default ScoreGauge
