import type { GameSettings } from 'constants/fpl'
import type { GameweekEvent } from 'types/fpl/gameweeks'
import type { Phase } from 'types/fpl/phases'
import type { PLTeamInfo } from 'types/fpl/teams'

export interface BasicData {
  events: GameweekEvent[],
  game_settings: typeof GameSettings,
  phases: Phase[],
  teams: PLTeamInfo[],
  total_players: number,
}
