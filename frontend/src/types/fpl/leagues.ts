export interface ClassicLeague {
  id: number
  name: string
  short_name: string | null
  entry_rank: number
  entry_last_rank: number
  rank: number | null
  rank_count: number | null
  closed: boolean
  league_type: string
}