export type ChipType = 'bboost' | 'freehit' | 'wildcard' | '3xc'

export interface Chip {
  chip: ChipType,
  count: number
}

export type ChipRow = {
  id: string
  chip: string | null
  chipLabel: string
  count: number
}

export const CHIP_LABEL: Record<ChipType, string> = {
  bboost: '🪑 Bench Boost',
  freehit: '💸 Free Hit',
  wildcard: '🃏 Wildcard',
  '3xc': '3️⃣ Triple Captain'
}