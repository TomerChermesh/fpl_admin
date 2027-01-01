import { describe, expect, it } from 'vitest'
import { scoreBuckets } from 'utils/scoreStrip'

describe('scoreBuckets', () => {
  it('groups scores into 10-point bands and keeps empty bands', () => {
    expect(scoreBuckets([29, 34, 37, 61, 65, 105])).toEqual([
      { from: 20, count: 1 },
      { from: 30, count: 2 },
      { from: 40, count: 0 },
      { from: 50, count: 0 },
      { from: 60, count: 2 },
      { from: 70, count: 0 },
      { from: 80, count: 0 },
      { from: 90, count: 0 },
      { from: 100, count: 1 },
    ])
  })

  it('returns nothing for no scores', () => {
    expect(scoreBuckets([])).toEqual([])
  })
})
