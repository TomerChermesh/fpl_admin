import threading
from typing import Any, Dict, List

import requests
from requests import Response

from config import settings
from constants.fpl import TRIPLE_CAPTAIN_MULTIPLIER


class FPLService:
    _instance = None
    _lock: threading.Lock = threading.Lock()
    base_url: str
    elements: dict
    user_leagues_dict: dict
    league_insights: list[str] = ['points', 'event_transfers', 'points_on_bench']

    def __init__(self):
        raise RuntimeError('Call getInstance method instead')

    @classmethod
    def get_instance(cls):
        if not cls._instance:
            with cls._lock:
                if not cls._instance:
                    cls._instance = cls.__new__(cls)
                    cls._instance.base_url = settings.base_url
                    cls._instance.elements = cls._instance.get_all_players()
                    cls._instance.user_leagues_dict = {}
                    return cls._instance
        else:
            return cls._instance

    @staticmethod
    def get_request(url: str, error_msg: str) -> Dict[str, Any]:
        try:
            response: Response = requests.get(url, timeout=10)
            response.raise_for_status()
            return response.json()
        except requests.exceptions.RequestException as e:
            raise RuntimeError(f'{error_msg}: {e}')

    def get_all_players(self) -> Dict[str, Any]:
        url = 'https://fantasy.premierleague.com/api/bootstrap-static/'
        error_msg: str = f'Failed to fetch all FPL players from FPL API'
        return self.get_request(url, error_msg).get('elements')

    def get_entry(self, team_id: int) -> Dict[str, Any]:
        url: str = f'{self.base_url}/entry/{team_id}'
        error_msg: str = f'Failed to fetch team {team_id} from FPL API'
        return self.get_request(url, error_msg)

    def get_league(self, league_id: int) -> Dict[str, Any]:
        url: str = f'{self.base_url}/leagues-classic/{league_id}/standings'
        error_msg: str = f'Failed to fetch league {league_id} from FPL API'
        return self.get_request(url, error_msg)

    def get_fpl_team_picks_by_gw(self, team_id: int, gw_number: int) -> Dict[str, Any]:
        url: str = f'{self.base_url}/entry/{team_id}/event/{gw_number}/picks/'
        error_msg: str = f'Failed to fetch picks for team {team_id} for gw {gw_number} from FPL API'
        return self.get_request(url, error_msg)

    def get_player(self, player_id: int) -> dict[str, Any]:
        for player in self.elements:
            if player['id'] == player_id:
                return player

    def get_player_name(self, player_id: int) -> str:
        player = self.get_player(player_id)
        return player['web_name']

    def get_league_captains(self, league_id: int, gw_number: int) -> List[Dict[str, Any]]:
        captains: Dict[str, Any] = {}
        data: Dict[str, Any] = self.get_league(league_id)

        for team in data['standings']['results']:
            player: Dict[str, Any] = self.get_fpl_team_captain(team['entry'], gw_number)
            is_triple_activated: bool = self.is_triple_activated(player)
            player_name: str = player['web_name']
            if player_name not in captains.keys():
                captains[player_name] = {
                    'player': player,
                    'count': 1,
                    'triple': 0
                }
            else:
                captains[player_name]['count'] += 1

            if is_triple_activated:
                captains[player_name]['triple'] += 1

        return [
            data for _, data in sorted(
                captains.items(),
                key=lambda kv: (
                    -kv[1].get('count', 0),
                    -kv[1].get('triple', 0),
                    kv[1].get('player').get('team', 0),
                    kv[1].get('player').get('web_name', '')
                )
            )
        ]

    @staticmethod
    def is_triple_activated(player_picked: Dict[str, Any]) -> bool:
        multiplier: int = player_picked.pop('multiplier')
        return multiplier == TRIPLE_CAPTAIN_MULTIPLIER

    def get_fpl_team_captain(self, team_id: int, gw_number: int) -> Dict[str, Any]:
        gw_team_data: Dict[str, Any] = self.get_fpl_team_picks_by_gw(team_id, gw_number)

        for player_picked in gw_team_data['picks']:
            if player_picked['is_captain']:
                captain: Dict[str, Any] = self.get_player(player_picked['element'])
                captain['multiplier'] = player_picked['multiplier']
                return captain

        return {}
    
    def get_league_chips(self, league_id: int, gw_number: int) -> List[Dict[str, int]]:
        chips = {}
        data: Dict[str, Any] = self.get_league(league_id)

        for team in data['standings']['results']:
            chip: str | None = self.get_fpl_team_picks_by_gw(team['entry'], gw_number)['active_chip']
            if chip in chips:
                chips[chip] += 1
            elif chip:
                chips[chip] = 1

        return sorted(
            [{'chip': chip, 'count': count} for chip, count in chips.items()],
            key=lambda x: x['count'],
            reverse=True
        )

    def get_league_insights(self, league_id: int, gw_number: int) -> Dict[str, Any]:
        insights = {}
        data: Dict[str, Any] = self.get_league(league_id)
        for team in data['standings']['results']:
            if team['rank'] == 1:
                insights['current_leader'] = team

            team_picks: Dict[str, Any] | None = self.get_fpl_team_picks_by_gw(team['entry'], gw_number)['entry_history']
            for insight in self.league_insights:
                self.calc_insight(insights, insight, team['entry_name'], team_picks)

        return insights

    @staticmethod
    def calc_insight(insights: Dict[str, Any], key: str, team_name: str, team_picks: Dict[str, Any]) -> None:
        if key in insights:
            if insights[key] < team_picks[key]:
                insights[key] = team_picks[key]
                insights[f'most_{key}'] = team_name
            elif insights[key] == team_picks[key]:
                insights[f'most_{key}'] = 'Multiple Teams'
        else:
            insights[key] = team_picks[key]
            insights[f'most_{key}'] = team_name


if __name__ == '__main__':
    fpl_service: FPLService = FPLService.get_instance()
    # print(fpl_service.get_entry(148100))
    # caps = fpl_service.get_league_captains(126176, 7)
    league_insights = fpl_service.get_league_insights(126176, 9)
    print(league_insights)
