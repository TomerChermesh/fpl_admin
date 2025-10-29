import type { Chip } from 'types/fpl/chips'
import type { ElementInfo } from 'types/fpl/elements'

type GameweekName = `Gameweek ${number}`

export interface GameweekEvent {
  id: number,
  name: GameweekName,
  deadline_time: string,
  average_entry_score: number,
  finished: boolean,
  data_checked: boolean,
  highest_scoring_entry: number,
  deadline_time_epoch: number,
  deadline_time_game_offset: number,
  highest_score: number,
  is_previous: boolean,
  is_current: boolean,
  is_next: boolean,
  cup_leagues_created: boolean,
  h2h_ko_matches_created: boolean,
  chip_plays: Chip[],
  most_selected: number,
  most_transferred_in: number,
  top_element: number,
  top_element_info: ElementInfo,
  transfers_made: number,
  most_captained: number,
  most_vice_captained: number
}
