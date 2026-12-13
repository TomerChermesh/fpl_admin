export interface TransferHighlightTeam {
  count: number
  entry_name: string
  manager_name: string
}

export interface TransferHitTeam {
  /** FPL hit size in points (4, 8, …); 0 when nobody took a hit */
  points: number
  entry_name: string
  manager_name: string
}

export interface TransferHighlightPlayer {
  player_id: number
  web_name: string
  /** FPL team id for shirt image */
  team_id: number
}

export interface TransferHighlightPlayers {
  players: TransferHighlightPlayer[]
  count: number
}

export interface TransferPenaltyBucket {
  /** FPL hit size in points (4, 8, 12, …) */
  points: number
  count: number
}

export interface LeagueTransferStats {
  save_transfer_count: number
  save_transfer_pct: number
  avg_transfers: number
  penalties_count: number
  penalties_pct: number
  /** Mean points hit among teams that took a penalty this GW (FPL units: 4, 8, …) */
  avg_penalty_points: number
  /** Mean minus points per league team this GW (total cost ÷ league size) */
  avg_hit_cost: number
  /** Teams per minus size — only buckets with count > 0 */
  penalty_cost_distribution: TransferPenaltyBucket[]
  most_gw_transfers: TransferHighlightTeam
  /** Team with the largest points hit this GW; missing in insights cached before it existed */
  biggest_hit?: TransferHitTeam
  most_transferred_in: TransferHighlightPlayers
  most_transferred_out: TransferHighlightPlayers
}
