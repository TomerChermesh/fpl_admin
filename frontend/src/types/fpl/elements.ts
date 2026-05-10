export interface ElementInfo {
  id: number,
  points: number
}

export interface Player {
  code: number
  element_type: number
  ep_next: string
  ep_this: string
  event_points: number
  first_name: string
  form: string
  id: number
  in_dreamteam: boolean
  news: string
  now_cost: number
  photo: string
  points_per_game: string
  second_name: string
  selected_by_percent: string
  special: boolean
  squad_number: number | null
  status: string
  team: number
  team_code: number
  total_points: number
  transfers_in: number
  transfers_in_event: number
  transfers_out: number
  transfers_out_event: number
  web_name: string
  region: number
  team_join_date: string
  birth_date: string
  opta_code: string
  shirt_url: string
  minutes: number
  goals_scored: number
  assists: number
  clean_sheets: number
  goals_conceded: number
  own_goals: number
  penalties_saved: number
  penalties_missed: number
  yellow_cards: number
  red_cards: number
  saves: number
  bonus: number
  defensive_contribution: number
  starts: number
  expected_goals: string
  expected_assists: string
  expected_goal_involvements: string
  expected_goals_conceded: string
  expected_goals_per_90: number
  saves_per_90: number
  expected_assists_per_90: number
  expected_goal_involvements_per_90: number
  expected_goals_conceded_per_90: number
  goals_conceded_per_90: number
  starts_per_90: number
  clean_sheets_per_90: number
  defensive_contribution_per_90: number
  direct_freekicks_order: number | null
  corners_and_indirect_freekicks_order: number | null
  penalties_order: number | null
}

export interface Captain {
  player: Player
  count: number
  triple: number
  /** Sum of FPL captain multipliers (2 normal, 3 triple chip) across league teams on this captain */
  multiplier_sum?: number
  /** Sum of pick multipliers (1 squad / 2 captain / 3 TC) for this element across all league entries */
  holder_weight_sum?: number
  /** How many league teams have this player in the squad for this GW */
  holder_count?: number
  /** (holder_count / league_size) × 100 — computed on backend */
  league_selected_by_pct?: number
  /** (holder_weight_sum / league_size) × 100 — computed on backend */
  league_selected_effective_pct?: number
  /**
   * Avg effective league exposure others use for Importance: if you hold the player, (sum−yourMult)/(n−1);
   * if you do not hold them while in the league, sum/n (full n).
   */
  importance_peer_effective_pct?: number
}

export interface PlayerSummary {
  id: number
  name: string
  team_id: number
  team_code: number
  team_name: string
  shirt_url: string
}
