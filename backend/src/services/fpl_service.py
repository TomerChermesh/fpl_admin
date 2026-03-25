import asyncio
import os
import time
import threading
from typing import Any, Dict, List, Optional

import requests

from src.constants.fpl import TRIPLE_CAPTAIN_MULTIPLIER


DEFAULT_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0 Safari/537.36',
    'Accept': 'application/json,text/plain,*/*',
}

FPL_BASE = os.getenv('FPL_BASE', 'https://fantasy.premierleague.com/api')

class FPLService:
    _instance = None
    _lock: threading.Lock = threading.Lock()
    elements: list[dict] | None
    teams: list[dict] | None
    user_leagues_dict: dict
    league_insights: list[str] = ['points', 'event_transfers', 'points_on_bench']

    def __init__(self):
        self.elements = None
        self.teams = None
        self.user_leagues_dict = {}

    @classmethod
    def get_instance(cls):
        if not cls._instance:
            with cls._lock:
                if not cls._instance:
                    cls._instance = cls.__new__(cls)
                    FPLService.__init__(cls._instance)
        return cls._instance


    def get_request(self, url: str, error_msg: str, retries: int = 3, backoff: float = 1.0) -> Dict[str, Any]:
        last_err: Exception | None = None
        for i in range(retries):
            try:
                response: requests.Response = requests.get(url, headers=DEFAULT_HEADERS, timeout=10)
                if response.status_code == 200:
                    return response.json()
                if response.status_code in (403, 429) or 500 <= response.status_code < 600:
                    last_err = RuntimeError(f'{error_msg}: HTTP {response.status_code}')
                    time.sleep(backoff * (i + 1))
                    continue
                response.raise_for_status()
                return response.json()
            except requests.RequestException as e:
                last_err = e
                time.sleep(backoff * (i + 1))
        raise RuntimeError(f'{error_msg}: {last_err}')

    def get_bootstrap_static(self) -> Dict[str, Any]:
        url = f'{FPL_BASE}/bootstrap-static/'
        error_msg = 'Failed to fetch bootstrap-static from FPL API'
        return self.get_request(url, error_msg)

    def get_all_players(self) -> List[Dict[str, Any]]:
        return self.get_bootstrap_static().get('elements', [])

    def ensure_bootstrap(self) -> None:
        if self.elements is None or self.teams is None:
            data = self.get_bootstrap_static()
            self.elements = data.get('elements', [])
            self.teams = data.get('teams', [])

    def get_players_summary(self) -> List[Dict[str, Any]]:
        self.ensure_bootstrap()
        teams_map: Dict[int, Dict[str, Any]] = {
            t['id']: {'short_name': t.get('short_name', ''), 'code': t.get('code', 0)}
            for t in (self.teams or [])
        }
        players = [
            {
                'id': p['id'],
                'name': p['web_name'],
                'team_id': p['team'],
                'team_code': p['team_code'],
                'team_name': teams_map.get(p['team'], {}).get('short_name', ''),
            }
            for p in (self.elements or [])
        ]
        return sorted(players, key=lambda x: x['name'].lower())

    async def search_entries_by_name(self, name: str, max_pages: int = 300) -> List[Dict[str, Any]]:
        import httpx as _httpx
        query = name.lower().strip()

        async def fetch_page(client: _httpx.AsyncClient, page: int) -> List[Dict[str, Any]]:
            try:
                r = await client.get(
                    f'{FPL_BASE}/leagues-classic/314/standings/?page_standings={page}',
                    timeout=10,
                    headers=DEFAULT_HEADERS,
                )
                return r.json().get('standings', {}).get('results', [])
            except Exception:
                return []

        async with _httpx.AsyncClient(follow_redirects=True) as client:
            pages = await asyncio.gather(*[fetch_page(client, p) for p in range(1, max_pages + 1)])

        matches = []
        for page_results in pages:
            for r in page_results:
                if query in r['entry_name'].lower() or query in r['player_name'].lower():
                    matches.append({
                        'entry': r['entry'],
                        'entry_name': r['entry_name'],
                        'player_name': r['player_name'],
                    })
        return matches

    def get_league_entries(self, league_id: int) -> List[Dict[str, Any]]:
        entries: List[Dict[str, Any]] = []
        page = 1
        while True:
            url = f'{FPL_BASE}/leagues-classic/{league_id}/standings/?page_standings={page}'
            data = self.get_request(url, f'Failed to fetch league {league_id}')
            standings = data.get('standings', {})
            results = standings.get('results', [])
            entries += [
                {'entry': r['entry'], 'entry_name': r['entry_name'], 'player_name': r['player_name']}
                for r in results
            ]
            if not standings.get('has_next'):
                break
            page += 1
        return entries

    def get_entry(self, team_id: int) -> Dict[str, Any]:
        url: str = f'{FPL_BASE}/entry/{team_id}'
        error_msg: str = f'Failed to fetch team {team_id} from FPL API'
        return self.get_request(url, error_msg)

    def get_league(self, league_id: int) -> Dict[str, Any]:
        url: str = f'{FPL_BASE}/leagues-classic/{league_id}/standings'
        error_msg: str = f'Failed to fetch league {league_id} from FPL API'
        return self.get_request(url, error_msg)

    def get_fpl_team_picks_by_gw(self, team_id: int, gw_number: int) -> Dict[str, Any]:
        url: str = f'{FPL_BASE}/entry/{team_id}/event/{gw_number}/picks/'
        error_msg: str = f'Failed to fetch picks for team {team_id} for gw {gw_number} from FPL API'
        return self.get_request(url, error_msg)

    def get_player(self, player_id: int) -> Dict[str, Any] | None:
        self.ensure_bootstrap()
        for player in self.elements or []:
            if player['id'] == player_id:
                return player
        return None

    def get_player_name(self, player_id: int) -> str:
        player = self.get_player(player_id)
        return player['web_name'] if player else ''

    @staticmethod
    def is_triple_activated(player_picked: Dict[str, Any]) -> bool:
        multiplier: int = player_picked.pop('multiplier', 1)
        return multiplier == TRIPLE_CAPTAIN_MULTIPLIER

    def get_fpl_team_captain(self, team_id: int, gw_number: int) -> Dict[str, Any]:
        self.ensure_bootstrap()
        gw_team_data: Dict[str, Any] = self.get_fpl_team_picks_by_gw(team_id, gw_number)

        for player_picked in gw_team_data.get('picks', []):
            if player_picked.get('is_captain'):
                captain = self.get_player(player_picked['element']) or {}
                captain = dict(captain)
                captain['multiplier'] = player_picked.get('multiplier', 1)
                return captain

        return {}

    def get_fpl_team_captain_with_exclusions(
        self, team_id: int, gw_number: int, excluded_ids: List[int]
    ) -> Dict[str, Any]:
        self.ensure_bootstrap()
        gw_team_data: Dict[str, Any] = self.get_fpl_team_picks_by_gw(team_id, gw_number)

        captain_pick: Optional[Dict[str, Any]] = None
        vice_pick: Optional[Dict[str, Any]] = None

        for player_picked in gw_team_data.get('picks', []):
            if player_picked.get('is_captain'):
                captain_pick = player_picked
            elif player_picked.get('is_vice_captain'):
                vice_pick = player_picked

        if captain_pick:
            captain_player = self.get_player(captain_pick['element']) or {}
            if captain_player.get('id') not in excluded_ids:
                captain_player = dict(captain_player)
                captain_player['multiplier'] = captain_pick.get('multiplier', 1)
                return captain_player

        if vice_pick:
            vice_player = self.get_player(vice_pick['element']) or {}
            if vice_player.get('id') not in excluded_ids:
                vice_player = dict(vice_player)
                vice_player['multiplier'] = vice_pick.get('multiplier', 1)
                return vice_player

        return {'web_name': 'No Captain', 'id': -1, '_no_captain': True}

    def get_league_captains(self, league_id: int, gw_number: int, excluded_ids: Optional[List[int]] = None) -> List[Dict[str, Any]]:
        captains: Dict[str, Any] = {}
        data: Dict[str, Any] = self.get_league(league_id)
        no_captain_count: int = 0
        excluded: List[int] = excluded_ids or []

        for team in data['standings']['results']:
            if excluded:
                player: Dict[str, Any] = self.get_fpl_team_captain_with_exclusions(team['entry'], gw_number, excluded)
            else:
                player = self.get_fpl_team_captain(team['entry'], gw_number)

            if player.get('_no_captain'):
                no_captain_count += 1
                continue

            is_triple_activated: bool = self.is_triple_activated(dict(player))
            player_name: str = player.get('web_name', '')
            if not player_name:
                continue
            if player_name not in captains:
                captains[player_name] = {'player': player, 'count': 1, 'triple': 0}
            else:
                captains[player_name]['count'] += 1
            if is_triple_activated:
                captains[player_name]['triple'] += 1

        result: List[Dict[str, Any]] = [
            entry for _, entry in sorted(
                captains.items(),
                key=lambda kv: (
                    -kv[1].get('count', 0),
                    -kv[1].get('triple', 0),
                    kv[1].get('player', {}).get('team', 0),
                    kv[1].get('player', {}).get('web_name', '')
                )
            )
        ]

        if no_captain_count > 0:
            result.append({
                'player': {'web_name': 'No Captain', 'id': -1},
                'count': no_captain_count,
                'triple': 0,
            })

        return result

    def get_league_chips(self, league_id: int, gw_number: int) -> List[Dict[str, int]]:
        chips: Dict[str, int] = {}
        data: Dict[str, Any] = self.get_league(league_id)

        for team in data['standings']['results']:
            chip = self.get_fpl_team_picks_by_gw(team['entry'], gw_number).get('active_chip')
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
        insights: Dict[str, Any] = {}
        data: Dict[str, Any] = self.get_league(league_id)
        for team in data['standings']['results']:
            if team['rank'] == 1:
                insights['current_leader'] = team

            team_picks = self.get_fpl_team_picks_by_gw(team['entry'], gw_number).get('entry_history')
            if not team_picks:
                continue
            for insight in self.league_insights:
                self.calc_insight(insights, insight, team['entry_name'], team.get('player_name', ''), team_picks)

        return insights

    @staticmethod
    def calc_insight(insights: Dict[str, Any], key: str, team_name: str, player_name: str, team_picks: Dict[str, Any]) -> None:
        if key in insights:
            if insights[key] < team_picks.get(key, 0):
                insights[key] = team_picks.get(key, 0)
                insights[f'most_{key}'] = team_name
                insights[f'most_{key}_manager'] = player_name
            elif insights[key] == team_picks.get(key, 0):
                insights[f'most_{key}'] = 'Multiple Teams'
                insights[f'most_{key}_manager'] = ''
        else:
            insights[key] = team_picks.get(key, 0)
            insights[f'most_{key}'] = team_name
            insights[f'most_{key}_manager'] = player_name


if __name__ == '__main__':
    fpl_service: FPLService = FPLService.get_instance()
    # print(fpl_service.get_entry(148100))
    # caps = fpl_service.get_league_captains(126176, 7)
    league_insights = fpl_service.get_league_insights(126176, 9)
    print(league_insights)
