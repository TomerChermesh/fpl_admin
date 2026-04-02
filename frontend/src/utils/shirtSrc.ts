/* eslint-disable */
export function shirtImageSrc(teamId: number): string {
  try {
    return require(`../assets/shirts/${teamId}.png`)
  } catch {
    return require('../assets/shirts/0.png')
  }
}
