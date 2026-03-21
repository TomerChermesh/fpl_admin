export const BASE_FPL_URL: string = `${process.env.REACT_APP_API_URL}/fpl`

export const BASE_ENTRIES_URL: string = `${BASE_FPL_URL}/entry`

export const SHIRT_URL = (teamId: number): string =>
  `${BASE_FPL_URL}/shirt/${teamId}`