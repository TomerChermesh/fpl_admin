import { keyframes } from '@mui/material/styles'

// Like TV graphics: strips fly in from off the left edge
const slideIn = keyframes`from { opacity: 0.4; transform: translateX(-110%); } to { transform: none; }`
const rise = keyframes`from { opacity: 0; transform: translateY(30px) scale(.7); } to { transform: none; }`
const grow = keyframes`from { transform: scaleX(0); } to { transform: scaleX(1); }`
const fill = keyframes`from { transform: translateY(100%); } to { transform: none; }`
const swing = keyframes`from { opacity: 0; transform: translateX(-50px) rotate(-14deg); } to { transform: none; }`

/** Short one-off entrance motion; the export passes still=true and gets the last frame */
const motion = (name: unknown, delayMs: number, still: boolean, duration = 0.55) =>
  still
    ? {}
    : {
        '@media screen': {
          animation: `${name} ${duration}s cubic-bezier(.2,.8,.2,1) ${delayMs}ms both`,
        },
      }

export const slideInSx = (delayMs: number, still: boolean) => motion(slideIn, delayMs, still, 0.6)
/** A share bar growing from the left */
export const growSx = (delayMs: number, still: boolean) => motion(grow, delayMs, still, 0.8)
/** Liquid rising inside a shape (SVG element) */
export const fillSx = (delayMs: number, still: boolean) => motion(fill, delayMs, still, 1.1)
export const riseSx = (delayMs: number, still: boolean) => motion(rise, delayMs, still, 0.5)
export const swingSx = (delayMs: number, still: boolean) => motion(swing, delayMs, still, 0.7)
