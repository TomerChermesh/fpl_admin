import { keyframes } from '@mui/material/styles'

const slideIn = keyframes`from { opacity: 0; transform: translateX(-40px); } to { opacity: 1; transform: none; }`
const rise = keyframes`from { opacity: 0; transform: translateY(18px) scale(.92); } to { opacity: 1; transform: none; }`
const swing = keyframes`from { opacity: 0; transform: translateX(-50px) rotate(-14deg); } to { opacity: 1; transform: none; }`

const motion = (name: unknown, delayMs: number, still: boolean, duration = 0.55) =>
  still
    ? {}
    : {
        '@media (prefers-reduced-motion: no-preference)': {
          animation: `${name} ${duration}s cubic-bezier(.2,.8,.2,1) ${delayMs}ms both`,
        },
      }

export const slideInSx = (delayMs: number, still: boolean) => motion(slideIn, delayMs, still)
export const riseSx = (delayMs: number, still: boolean) => motion(rise, delayMs, still, 0.5)
export const swingSx = (delayMs: number, still: boolean) => motion(swing, delayMs, still, 0.7)
