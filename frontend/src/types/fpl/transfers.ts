export interface TransferHighlightTeam {
  count: number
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

export interface LeagueTransferStats {
  save_transfer_count: number
  save_transfer_pct: number
  avg_transfers: number
  penalties_count: number
  penalties_pct: number
  /** Mean points hit among teams that took a penalty this GW (FPL units: 4, 8, …) */
  avg_penalty_points: number
  most_gw_transfers: TransferHighlightTeam
  most_transferred_in: TransferHighlightPlayers
  most_transferred_out: TransferHighlightPlayers
}
