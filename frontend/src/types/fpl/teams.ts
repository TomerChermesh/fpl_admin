import type { ClassicLeague } from './leagues'

export interface PLTeamInfo {
  code: number,
  draw: number,
  form: number | null,
  id: number,
  loss: number,
  name: string,
  played: number,
  points: number,
  position: number,
  short_name: string,
  strength: number,
  team_division: number | null,
  unavailable: boolean,
  win: number,
  strength_overall_home: number,
  strength_overall_away: number,
  strength_attack_home: number,
  strength_attack_away: number,
  strength_defence_home: number,
  strength_defence_away: number,
  pulse_id: number
}

export interface TeamData {
  id: number,
  joined_time: string,
  started_event: number,
  favourite_team: number,
  player_first_name: string,
  player_last_name: string,
  player_region_id: number,
  player_region_name: string,
  player_region_iso_code_short: string,
  player_region_iso_code_long: string,
  summary_overall_points: number,
  summary_overall_rank: number,
  summary_event_points: number,
  summary_event_rank: number,
  current_event: number,
  leagues: {
      classic: ClassicLeague[]
      cup?: any
      h2h?: any
      [key: string]: any
    }
  name: string,
  name_change_blocked: boolean,
  kit: string,
  last_deadline_bank: number,
  last_deadline_value: number,
  last_deadline_total_transfers: number,
  years_active: number,
  entered_events: number[]
}
