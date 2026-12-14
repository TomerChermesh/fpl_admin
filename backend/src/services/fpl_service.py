import asyncio
import os
import time
import threading
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import Any, Dict, List, Optional, Tuple

import requests

from src.constants.fpl import TRIPLE_CAPTAIN_MULTIPLIER
from src.db import MongoUnavailableError, get_collection_if_available
from src.logger import AppLogger
from src.services.ai_service import compute_interest_score_fallback, generate_gw_interest_score

logger = AppLogger.get()


DEFAULT_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0 Safari/537.36',
    'Accept': 'application/json,text/plain,*/*',
}

FPL_BASE = os.getenv('FPL_BASE', 'https://fantasy.premierleague.com/api')

LEAGUE_CACHE_TTL = 3600  # seconds

# FPL starting XI shape: 1 GKP, DEF/MID/FWD counts (sum to 10 outfield + 1 GK = 11)
_LEAGUE_TEMPLATE_FORMATIONS: Tuple[Tuple[int, int, int], ...] = (
    (3, 5, 2),
    (3, 4, 3),
    (4, 3, 3),
    (4, 4, 2),
    (4, 5, 1),
    (5, 3, 2),
    (5, 4, 1),
)


class FPLService:
    _instance = None
    _lock: threading.Lock = threading.Lock()
    elements: list[dict] | None
    teams: list[dict] | None
    _league_cache: dict
    league_insights: list[str] = ['points', 'event_transfers', 'points_on_bench']

    def __init__(self):
        self.elements = None
        self.teams = None
        self._league_cache = {}  # {league_id: {"data": {...}, "fetched_at": float}}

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
                logger.warning(f'HTTP {response.status_code} for {url} (attempt {i+1}/{retries})')
                if response.status_code in (403, 429) or 500 <= response.status_code < 600:
                    last_err = RuntimeError(f'{error_msg}: HTTP {response.status_code}')
                    time.sleep(backoff * (i + 1))
                    continue
                response.raise_for_status()
                return response.json()
            except requests.RequestException as e:
                logger.warning(f'Request failed for {url} (attempt {i+1}/{retries}): {e}')
                last_err = e
                time.sleep(backoff * (i + 1))
        logger.error(f'All retries exhausted for {url}: {last_err}')
        raise RuntimeError(f'{error_msg}: {last_err}')

    def get_bootstrap_static(self) -> Dict[str, Any]:
        url = f'{FPL_BASE}/bootstrap-static/'
        error_msg = 'Failed to fetch bootstrap-static from FPL API'
        return self.get_request(url, error_msg)

    def get_all_players(self) -> List[Dict[str, Any]]:
        return self.get_bootstrap_static().get('elements', [])

    def ensure_bootstrap(self) -> None:
        if self.elements is None or self.teams is None:
            logger.info('Fetching bootstrap-static from FPL')
            data = self.get_bootstrap_static()
            self.elements = data.get('elements', [])
            self.teams = data.get('teams', [])
            logger.info(f'Loaded {len(self.elements or [])} players, {len(self.teams or [])} teams')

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

    def get_teams_summary(self) -> List[Dict[str, Any]]:
        self.ensure_bootstrap()
        teams = [
            {
                'id': t['id'],
                'name': t.get('name', ''),
                'short_name': t.get('short_name', ''),
                'code': t.get('code', 0),
            }
            for t in (self.teams or [])
        ]
        return sorted(teams, key=lambda x: x['name'].lower())

    def search_entries_by_name(self, name: str, limit: int = 20) -> List[Dict[str, Any]]:
        query = name.strip()
        col = get_collection_if_available('fpl_users')
        if col is None:
            raise MongoUnavailableError('Name search requires MongoDB')
        results = col.find(
            {
                'country': 'IL',
                '$or': [
                    {'team_name':         {'$regex': query, '$options': 'i'}},
                    {'team_manager_name': {'$regex': query, '$options': 'i'}},
                ],
            },
            {'_id': 0, 'team_id': 1, 'team_name': 1, 'team_manager_name': 1},
        ).limit(limit)
        entries = [
            {
                'entry':       r['team_id'],
                'entry_name':  r['team_name'],
                'player_name': r['team_manager_name'],
            }
            for r in results
        ]
        return entries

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
        logger.info(f'league {league_id}: {len(entries)} entries fetched')
        return entries

    def get_entry(self, team_id: int) -> Dict[str, Any]:
        col = get_collection_if_available('fpl_entries')
        cached: Dict[str, Any] | None = None
        if col is not None:
            try:
                cached = col.find_one(
                    {'id': team_id, 'cached_at': {'$gt': time.time() - LEAGUE_CACHE_TTL}},
                    {'_id': 0},
                )
            except Exception as e:
                logger.warning(f'team_id={team_id} mongo cache read failed: {e}')

        if cached:
            logger.info(f'team_id={team_id} served from DB cache')
            cached.pop('cached_at', None)
            return cached

        logger.info(f'team_id={team_id} fetching from FPL')
        url: str = f'{FPL_BASE}/entry/{team_id}'
        error_msg: str = f'Failed to fetch team {team_id} from FPL API'
        data = self.get_request(url, error_msg)

        if not data.get('id'):
            logger.warning(f'FPL returned no id for team_id={team_id}: {data}')

        if col is not None:
            try:
                col.update_one({'id': team_id}, {'$set': {**data, 'cached_at': time.time()}}, upsert=True)
                users_col = get_collection_if_available('fpl_users')
                if users_col is not None:
                    users_col.update_one(
                        {'team_id': team_id},
                        {'$set': {
                            'team_id': team_id,
                            'team_name': data.get('name', ''),
                            'team_manager_name': f"{data.get('player_first_name', '')} {data.get('player_last_name', '')}".strip(),
                        }},
                        upsert=True,
                    )
            except Exception as e:
                logger.warning(f'team_id={team_id} mongo cache write failed: {e}')

        logger.info(f'team_id={team_id} fetched from FPL: "{data.get("name", "")}"')
        return data

    def get_league(self, league_id: int) -> Dict[str, Any]:
        now = time.time()
        cached = self._league_cache.get(league_id)
        if cached and now - cached['fetched_at'] < LEAGUE_CACHE_TTL:
            return cached['data']
        url: str = f'{FPL_BASE}/leagues-classic/{league_id}/standings'
        error_msg: str = f'Failed to fetch league {league_id} from FPL API'
        data = self.get_request(url, error_msg)
        n_teams = len(data.get('standings', {}).get('results', []))
        logger.info(f'league_id={league_id} fetched: {n_teams} teams')
        self._league_cache[league_id] = {'data': data, 'fetched_at': now}
        return data

    def get_fpl_team_picks_by_gw(self, team_id: int, gw_number: int) -> Dict[str, Any]:
        url: str = f'{FPL_BASE}/entry/{team_id}/event/{gw_number}/picks/'
        error_msg: str = f'Failed to fetch picks for team {team_id} for gw {gw_number} from FPL API'
        return self.get_request(url, error_msg)

    def _fetch_league_gw_picks_batch(
        self, entry_ids: List[int], gw_number: int
    ) -> Dict[int, Dict[str, Any]]:
        """Fetch GW picks for many entries in parallel (one round-trip per team)."""
        picks_by_entry: Dict[int, Dict[str, Any]] = {}
        if not entry_ids:
            return picks_by_entry
        max_workers = min(12, len(entry_ids))
        with ThreadPoolExecutor(max_workers=max_workers) as pool:
            futures = {
                pool.submit(self.get_fpl_team_picks_by_gw, eid, gw_number): eid
                for eid in entry_ids
            }
            for fut in as_completed(futures):
                eid = futures[fut]
                picks_by_entry[eid] = fut.result()
        return picks_by_entry

    def get_entry_pick_element_ids(self, team_id: int, gw_number: int) -> List[int]:
        rows = self.get_entry_picks_with_multipliers(team_id, gw_number)
        return [r['element'] for r in rows]

    def get_entry_picks_with_multipliers(self, team_id: int, gw_number: int) -> List[Dict[str, int]]:
        data: Dict[str, Any] = self.get_fpl_team_picks_by_gw(team_id, gw_number)
        picks: List[Dict[str, Any]] = data.get('picks') or []
        out: List[Dict[str, int]] = []
        for p in picks:
            el = p.get('element')
            if el is None:
                continue
            out.append({
                'element': int(el),
                'multiplier': self.pick_effective_multiplier(p),
            })
        return out

    def get_entry_history(self, team_id: int) -> Dict[str, Any]:
        url: str = f'{FPL_BASE}/entry/{team_id}/history/'
        error_msg: str = f'Failed to fetch history for team {team_id} from FPL API'
        return self.get_request(url, error_msg)

    def _fetch_entry_histories_batch(
        self, entry_ids: List[int]
    ) -> Dict[int, Dict[str, Any]]:
        histories: Dict[int, Dict[str, Any]] = {}
        if not entry_ids:
            return histories
        max_workers = min(12, len(entry_ids))
        with ThreadPoolExecutor(max_workers=max_workers) as pool:
            futures = {
                pool.submit(self.get_entry_history, eid): eid
                for eid in entry_ids
            }
            for fut in as_completed(futures):
                eid = futures[fut]
                histories[eid] = fut.result()
        return histories

    def get_entry_transfers_list(self, entry_id: int) -> List[Dict[str, Any]]:
        url: str = f'{FPL_BASE}/entry/{entry_id}/transfers/'
        error_msg: str = f'Failed to fetch transfers for entry {entry_id}'
        data: Any = self.get_request(url, error_msg)
        return data if isinstance(data, list) else []

    @staticmethod
    def _free_transfers_at_start_of_gw(history_by_event: Dict[int, Dict[str, Any]], gw: int) -> int:
        """Free transfers available at the start of gameweek `gw` (before making moves), max 5."""
        if gw <= 1:
            return 1
        if not history_by_event:
            return 1
        first_event: int = min(history_by_event.keys())
        ft: int = 1
        for ev in range(first_event, gw):
            row = history_by_event.get(ev)
            transfers: int = int(row.get('event_transfers') or 0) if row else 0
            free_used: int = min(transfers, ft)
            ft = min(ft - free_used + 1, 5)
        return ft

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

    @staticmethod
    def pick_effective_multiplier(pick: Dict[str, Any]) -> int:
        """Weight for league holding stats: 1 squad, 2+ captain, 3 triple. FPL may return multiplier 1 on captain rows for past GWs."""
        raw: int = int(pick.get('multiplier', 1) or 1)
        if pick.get('is_captain'):
            return max(raw, 2)
        return raw

    @staticmethod
    def pick_is_xi_starter(pick: Dict[str, Any]) -> bool:
        """FPL pick positions 1–11 are the starting XI for that GW."""
        pos = int(pick.get('position', 99) or 99)
        return 1 <= pos <= 11

    def _captain_from_picks_plain(self, gw_team_data: Dict[str, Any]) -> Dict[str, Any]:
        for player_picked in gw_team_data.get('picks', []):
            if player_picked.get('is_captain'):
                captain = self.get_player(player_picked['element']) or {}
                captain = dict(captain)
                captain['multiplier'] = player_picked.get('multiplier', 1)
                return captain
        return {}

    def _captain_from_picks_exclusions(
        self,
        gw_team_data: Dict[str, Any],
        excluded_ids: List[int],
        exc_teams: List[int],
    ) -> Dict[str, Any]:
        captain_pick: Optional[Dict[str, Any]] = None
        vice_pick: Optional[Dict[str, Any]] = None

        for player_picked in gw_team_data.get('picks', []):
            if player_picked.get('is_captain'):
                captain_pick = player_picked
            elif player_picked.get('is_vice_captain'):
                vice_pick = player_picked

        if captain_pick:
            captain_player = self.get_player(captain_pick['element']) or {}
            if not self._is_excluded(captain_player, excluded_ids, exc_teams):
                captain_player = dict(captain_player)
                captain_player['multiplier'] = captain_pick.get('multiplier', 1)
                return captain_player

        if vice_pick:
            vice_player = self.get_player(vice_pick['element']) or {}
            if not self._is_excluded(vice_player, excluded_ids, exc_teams):
                vice_player = dict(vice_player)
                vice_player['multiplier'] = vice_pick.get('multiplier', 1)
                return vice_player

        return {'web_name': 'No Captain', 'id': -1, '_no_captain': True}

    def get_fpl_team_captain(self, team_id: int, gw_number: int) -> Dict[str, Any]:
        self.ensure_bootstrap()
        gw_team_data: Dict[str, Any] = self.get_fpl_team_picks_by_gw(team_id, gw_number)
        return self._captain_from_picks_plain(gw_team_data)

    def _is_excluded(
        self, player: Dict[str, Any], excluded_ids: List[int], excluded_team_ids: List[int]
    ) -> bool:
        return player.get('id') in excluded_ids or player.get('team') in excluded_team_ids

    @staticmethod
    def _effective_xi_after_exclusions(
        picks: List[Dict[str, Any]],
        excluded_ids: set[int],
        excluded_team_ids: set[int],
        players_by_id: Dict[int, Dict[str, Any]],
    ) -> List[Dict[str, Any]]:
        """Apply FPL substitution order after removing excluded starting players.

        First restore the minimum legal formation (1 GKP, 3 DEF, 3 MID, 1 FWD)
        with the earliest available bench player of each required position. Then
        fill remaining vacancies with outfield bench players in their pick order.
        """
        starters = sorted(
            (p for p in picks if FPLService.pick_is_xi_starter(p)),
            key=lambda p: int(p.get('position', 99) or 99),
        )
        bench = sorted(
            (p for p in picks if not FPLService.pick_is_xi_starter(p)),
            key=lambda p: int(p.get('position', 99) or 99),
        )

        def player_for(pick: Dict[str, Any]) -> Tuple[int, Dict[str, Any]]:
            element_id = int(pick.get('element', 0) or 0)
            return element_id, players_by_id.get(element_id, {})

        def is_excluded(pick: Dict[str, Any]) -> bool:
            element_id, player = player_for(pick)
            return element_id in excluded_ids or int(player.get('team', 0) or 0) in excluded_team_ids

        xi = [pick for pick in starters if not is_excluded(pick)]
        available_bench = [pick for pick in bench if not is_excluded(pick)]
        selected_bench_indexes: set[int] = set()
        position_counts: Counter[int] = Counter(
            int(player_for(pick)[1].get('element_type', 0) or 0)
            for pick in xi
        )

        def add_first_bench_of_type(element_type: int) -> None:
            for index, pick in enumerate(available_bench):
                if index in selected_bench_indexes:
                    continue
                if int(player_for(pick)[1].get('element_type', 0) or 0) != element_type:
                    continue
                selected_bench_indexes.add(index)
                xi.append(pick)
                position_counts[element_type] += 1
                return

        for element_type, minimum in ((1, 1), (2, 3), (3, 3), (4, 1)):
            while position_counts[element_type] < minimum:
                before = position_counts[element_type]
                add_first_bench_of_type(element_type)
                if position_counts[element_type] == before:
                    break

        # A goalkeeper can only replace a goalkeeper. Once the legal minimum
        # is met, use the original bench order for remaining outfield vacancies.
        for index, pick in enumerate(available_bench):
            if len(xi) >= 11:
                break
            if index in selected_bench_indexes:
                continue
            if int(player_for(pick)[1].get('element_type', 0) or 0) == 1:
                continue
            xi.append(pick)

        return xi

    def get_fpl_team_captain_with_exclusions(
        self,
        team_id: int,
        gw_number: int,
        excluded_ids: List[int],
        excluded_team_ids: Optional[List[int]] = None,
    ) -> Dict[str, Any]:
        self.ensure_bootstrap()
        gw_team_data: Dict[str, Any] = self.get_fpl_team_picks_by_gw(team_id, gw_number)
        exc_teams: List[int] = excluded_team_ids or []
        return self._captain_from_picks_exclusions(gw_team_data, excluded_ids, exc_teams)

    def _league_captains_with_xi_sets(
        self,
        league_id: int,
        gw_number: int,
        excluded_ids: Optional[List[int]] = None,
        excluded_team_ids: Optional[List[int]] = None,
        results: Optional[List[Dict[str, Any]]] = None,
        picks_by_entry: Optional[Dict[int, Dict[str, Any]]] = None,
    ) -> Tuple[List[Dict[str, Any]], List[frozenset[int]], Dict[int, int]]:
        """Captain table, one frozen XI set per league row (``entries`` order), and XI start counts."""
        captains: Dict[str, Any] = {}
        entries = results if results is not None else self.get_league(league_id)['standings']['results']
        if picks_by_entry is None:
            entry_ids = [int(team['entry']) for team in entries]
            picks_by_entry = self._fetch_league_gw_picks_batch(entry_ids, gw_number)
        no_captain_count: int = 0
        excluded: List[int] = excluded_ids or []
        exc_teams: List[int] = excluded_team_ids or []
        excluded_id_set = set(excluded)
        excluded_team_id_set = set(exc_teams)
        players_by_id: Dict[int, Dict[str, Any]] = {}
        if excluded_id_set or excluded_team_id_set:
            self.ensure_bootstrap()
            players_by_id = {
                int(player['id']): player
                for player in self.elements or []
                if player.get('id') is not None
            }

        starts_weights: Dict[int, int] = {}
        starts_counts: Dict[int, int] = {}
        xi_sets: List[frozenset[int]] = []

        for team in entries:
            gw_team_data = picks_by_entry[int(team['entry'])]
            xi_ids: List[int] = []
            picks = gw_team_data.get('picks', [])
            xi_picks = (
                self._effective_xi_after_exclusions(
                    picks, excluded_id_set, excluded_team_id_set, players_by_id
                )
                if excluded_id_set or excluded_team_id_set
                else (p for p in picks if self.pick_is_xi_starter(p))
            )
            for p in xi_picks:
                el = p.get('element')
                if el is None:
                    continue
                eid = int(el)
                w = self.pick_effective_multiplier(p)
                starts_weights[eid] = starts_weights.get(eid, 0) + w
                starts_counts[eid] = starts_counts.get(eid, 0) + 1
                xi_ids.append(eid)
            xi_sets.append(frozenset(xi_ids))

            if excluded or exc_teams:
                player = self._captain_from_picks_exclusions(gw_team_data, excluded, exc_teams)
            else:
                player = self._captain_from_picks_plain(gw_team_data)

            if player.get('_no_captain'):
                no_captain_count += 1
                continue

            is_triple_activated: bool = self.is_triple_activated(dict(player))
            player_name: str = player.get('web_name', '')
            if not player_name:
                continue
            mult: int = int(player.get('multiplier') or 2)
            if player_name not in captains:
                captains[player_name] = {'player': player, 'count': 1, 'triple': 0, 'multiplier_sum': mult}
            else:
                captains[player_name]['count'] += 1
                captains[player_name]['multiplier_sum'] = int(
                    captains[player_name].get('multiplier_sum', 0)
                ) + mult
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
                'multiplier_sum': 0,
                'starts_league_count': 0,
                'starts_league_weight_sum': 0,
                'starts_league_pct': 0.0,
                'starts_league_effective_pct': 0.0,
            })

        n_teams: int = len(entries)
        for entry in result:
            pl = entry.get('player') or {}
            pid = pl.get('id')
            if isinstance(pid, int) and pid > 0:
                entry['starts_league_count'] = starts_counts.get(pid, 0)
                entry['starts_league_weight_sum'] = starts_weights.get(pid, 0)
            else:
                entry['starts_league_count'] = 0
                entry['starts_league_weight_sum'] = 0
            if n_teams > 0:
                sc = int(entry.get('starts_league_count', 0))
                sw = int(entry.get('starts_league_weight_sum', 0))
                entry['starts_league_pct'] = round((sc / n_teams) * 100, 1)
                entry['starts_league_effective_pct'] = round((sw / n_teams) * 100, 1)
            else:
                entry['starts_league_pct'] = 0.0
                entry['starts_league_effective_pct'] = 0.0

        return result, xi_sets, starts_counts

    def get_league_captains(
        self,
        league_id: int,
        gw_number: int,
        excluded_ids: Optional[List[int]] = None,
        excluded_team_ids: Optional[List[int]] = None,
        results: Optional[List[Dict[str, Any]]] = None,
    ) -> List[Dict[str, Any]]:
        captains, _, _ = self._league_captains_with_xi_sets(
            league_id, gw_number, excluded_ids, excluded_team_ids, results=results
        )
        return captains

    @staticmethod
    def _mean_pairwise_jaccard(sets_list: List[frozenset[int]]) -> float:
        n = len(sets_list)
        if n < 2:
            return 0.0
        total = 0.0
        pairs = 0
        for i in range(n):
            for j in range(i + 1, n):
                a, b = sets_list[i], sets_list[j]
                inter = len(a & b)
                union = len(a | b)
                if union == 0:
                    continue
                total += inter / union
                pairs += 1
        if pairs == 0:
            return 0.0
        return round(total / pairs, 4)

    def build_league_template_xi(self, starts_counts: Dict[int, int], n_teams: int) -> Dict[str, Any]:
        """Most popular valid FPL XI: maximize sum of league start counts under formation rules."""
        self.ensure_bootstrap()
        pools: Dict[int, List[Tuple[int, int]]] = {1: [], 2: [], 3: [], 4: []}
        for eid, cnt in starts_counts.items():
            pl = self.get_player(int(eid)) or {}
            et = int(pl.get('element_type', 0) or 0)
            if et not in pools:
                continue
            pools[et].append((int(eid), int(cnt)))
        for k in pools:
            pools[k].sort(key=lambda t: (-t[1], t[0]))

        best_score = -1
        best_rows: List[Dict[str, Any]] = []
        best_line: str = ''

        for ndef, nmid, nfwd in _LEAGUE_TEMPLATE_FORMATIONS:
            gk_pool = pools[1]
            if len(gk_pool) < 1 or len(pools[2]) < ndef or len(pools[3]) < nmid or len(pools[4]) < nfwd:
                continue
            chosen: List[Tuple[int, int]] = []
            chosen.extend(gk_pool[:1])
            chosen.extend(pools[2][:ndef])
            chosen.extend(pools[3][:nmid])
            chosen.extend(pools[4][:nfwd])
            score = sum(c for _, c in chosen)
            if score > best_score:
                best_score = score
                best_line = f'{ndef}-{nmid}-{nfwd}'
                best_rows = []
                for eid, cnt in chosen:
                    prow = dict(self.get_player(eid) or {})
                    best_rows.append({
                        'player': prow,
                        'starts_league_count': cnt,
                        'starts_league_pct': round((cnt / n_teams) * 100, 1) if n_teams else 0.0,
                    })

        if not best_rows or best_score < 0:
            return {
                'formation': '',
                'players': [],
                'template_start_sum': 0,
            }
        return {
            'formation': best_line,
            'players': best_rows,
            'template_start_sum': int(best_score),
        }

    def get_league_chips(
        self,
        league_id: int,
        gw_number: int,
        results: Optional[List[Dict[str, Any]]] = None,
        picks_by_entry: Optional[Dict[int, Dict[str, Any]]] = None,
    ) -> List[Dict[str, int]]:
        chips: Dict[str, int] = {}
        entries = results if results is not None else self.get_league(league_id)['standings']['results']
        if picks_by_entry is None:
            entry_ids = [int(team['entry']) for team in entries]
            picks_by_entry = self._fetch_league_gw_picks_batch(entry_ids, gw_number)

        for team in entries:
            chip = picks_by_entry[int(team['entry'])].get('active_chip')
            if chip in chips:
                chips[chip] += 1
            elif chip:
                chips[chip] = 1

        return sorted(
            [{'chip': chip, 'count': count} for chip, count in chips.items()],
            key=lambda x: x['count'],
            reverse=True
        )

    def _gw_transfer_element_ids(
        self, entry_id: int, gw_number: int
    ) -> Tuple[List[int], List[int]]:
        try:
            raw = self.get_entry_transfers_list(entry_id)
        except Exception:
            return [], []
        ins: List[int] = []
        outs: List[int] = []
        for t in raw:
            if int(t.get('event', 0)) != gw_number:
                continue
            ins.append(int(t['element_in']))
            outs.append(int(t['element_out']))
        return ins, outs

    def _aggregate_league_transfer_moves(
        self, entry_ids: List[int], gw_number: int
    ) -> Tuple[Counter[int], Counter[int]]:
        in_counts: Counter[int] = Counter()
        out_counts: Counter[int] = Counter()
        if not entry_ids:
            return in_counts, out_counts
        max_workers = min(12, len(entry_ids))
        with ThreadPoolExecutor(max_workers=max_workers) as pool:
            futures = [pool.submit(self._gw_transfer_element_ids, eid, gw_number) for eid in entry_ids]
            for fut in as_completed(futures):
                ins, outs = fut.result()
                for i in ins:
                    in_counts[i] += 1
                for o in outs:
                    out_counts[o] += 1
        return in_counts, out_counts

    @staticmethod
    def _top_team(rows: List[Tuple[int, str, str]]) -> Dict[str, Any]:
        """Team with the highest value; ties collapse to 'N Teams' with no manager name."""
        top_value = max((r[0] for r in rows), default=0)
        if top_value == 0:
            return {'value': 0, 'entry_name': '', 'manager_name': ''}
        top = [r for r in rows if r[0] == top_value]
        if len(top) == 1:
            return {'value': top_value, 'entry_name': top[0][1], 'manager_name': top[0][2]}
        return {'value': top_value, 'entry_name': f'{len(top)} Teams', 'manager_name': ''}

    @staticmethod
    def _counter_top(ctr: Counter[int]) -> Dict[str, Any]:
        if not ctr:
            return {'player_ids': [], 'count': 0}
        _, top_cnt = ctr.most_common(1)[0]
        top_ids = [pid for pid, cnt in ctr.items() if cnt == top_cnt]
        return {'player_ids': top_ids, 'count': int(top_cnt)}

    def get_league_transfer_stats(self, league_id: int, gw_number: int, results: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
        entries = results if results is not None else self.get_league(league_id)['standings']['results']
        n: int = len(entries)
        save_count: int = 0
        penalties_count: int = 0
        sum_transfers: int = 0
        sum_penalty_cost: int = 0
        gw_transfer_rows: List[Tuple[int, str, str]] = []
        hit_rows: List[Tuple[int, str, str]] = []
        cost_distribution: Counter[int] = Counter()

        entry_ids = [int(team['entry']) for team in entries]
        histories = self._fetch_entry_histories_batch(entry_ids)

        for team in entries:
            entry: int = int(team['entry'])
            hist: Dict[str, Any] = histories[entry]
            current: List[Dict[str, Any]] = hist.get('current') or []
            by_ev: Dict[int, Dict[str, Any]] = {int(r['event']): r for r in current}

            row: Dict[str, Any] | None = by_ev.get(gw_number)
            transfers: int = int(row.get('event_transfers') or 0) if row else 0
            cost_pts: int = int(row.get('event_transfers_cost') or 0) if row else 0

            sum_transfers += transfers
            manager_name: str = team.get('player_name', '') or ''
            gw_transfer_rows.append((transfers, team['entry_name'], manager_name))
            hit_rows.append((cost_pts, team['entry_name'], manager_name))

            if transfers == 0:
                ft_start: int = self._free_transfers_at_start_of_gw(by_ev, gw_number)
                if ft_start < 5:
                    save_count += 1

            if cost_pts > 0:
                penalties_count += 1
                sum_penalty_cost += cost_pts
                cost_distribution[cost_pts] += 1

        avg_transfers: float = round(sum_transfers / n, 2) if n else 0.0
        avg_penalty: float = -1 * (
            round(sum_penalty_cost / n, 2) if penalties_count else 0.0
        )
        avg_hit_cost: float = round(sum_penalty_cost / n, 2) if n else 0.0
        save_pct: float = round((save_count / n) * 100, 2) if n else 0.0
        pen_pct: float = round((penalties_count / n) * 100, 2) if n else 0.0
        penalty_cost_distribution: List[Dict[str, int]] = [
            {'points': int(pts), 'count': int(cnt)}
            for pts, cnt in sorted(cost_distribution.items())
        ]

        most_gw = self._top_team(gw_transfer_rows)
        most_gw_transfers: Dict[str, Any] = {
            'count': most_gw['value'],
            'entry_name': most_gw['entry_name'],
            'manager_name': most_gw['manager_name'],
        }
        top_hit = self._top_team(hit_rows)
        biggest_hit: Dict[str, Any] = {
            'points': top_hit['value'],
            'entry_name': top_hit['entry_name'],
            'manager_name': top_hit['manager_name'],
        }

        entry_ids = [team['entry'] for team in entries]
        in_counts, out_counts = self._aggregate_league_transfer_moves(entry_ids, gw_number)
        self.ensure_bootstrap()

        def resolve_players(raw: Dict[str, Any]) -> Dict[str, Any]:
            players = []
            for pid in raw['player_ids'][:5]:
                pl = self.get_player(int(pid)) or {}
                players.append({
                    'player_id': int(pid),
                    'web_name': pl.get('web_name', ''),
                    'team_id': int(pl.get('team', 0)),
                })
            return {'players': players, 'count': raw['count']}

        most_in = resolve_players(self._counter_top(in_counts))
        most_out = resolve_players(self._counter_top(out_counts))

        return {
            'save_transfer_count': save_count,
            'save_transfer_pct': save_pct,
            'avg_transfers': avg_transfers,
            'penalties_count': penalties_count,
            'penalties_pct': pen_pct,
            'avg_penalty_points': avg_penalty,
            'avg_hit_cost': avg_hit_cost,
            'penalty_cost_distribution': penalty_cost_distribution,
            'most_gw_transfers': most_gw_transfers,
            'biggest_hit': biggest_hit,
            'most_transferred_in': most_in,
            'most_transferred_out': most_out,
        }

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


    def _apply_importance_for_starts_league(
        self,
        captains: List[Dict[str, Any]],
        results: List[Dict[str, Any]],
        gw_number: int,
        viewer_entry_id: Optional[int],
        viewer_in_league: bool,
    ) -> None:
        """Peer % and Importance from XI-only league weights; stake = 100 × viewer XI weight (0 if benched)."""
        n_teams: int = len(results)
        viewer_xi_weight: Dict[int, int] = {}
        if viewer_entry_id is not None:
            try:
                gw = self.get_fpl_team_picks_by_gw(int(viewer_entry_id), gw_number)
                for p in gw.get('picks', []):
                    el = p.get('element')
                    if el is None:
                        continue
                    if not self.pick_is_xi_starter(p):
                        continue
                    viewer_xi_weight[int(el)] = self.pick_effective_multiplier(p)
            except Exception as e:
                logger.warning(f'viewer XI picks for importance failed entry={viewer_entry_id}: {e}')
        for cap in captains:
            pl = cap.get('player') or {}
            pid = pl.get('id')
            if not isinstance(pid, int) or pid <= 0 or n_teams <= 0:
                cap['importance_peer_effective_pct'] = 0.0
                cap['importance_pct'] = 0.0
                continue
            h = int(cap.get('starts_league_weight_sum', 0))
            my_w = int(viewer_xi_weight.get(pid, 0))
            if n_teams == 1:
                peer = 0.0
            elif viewer_in_league and my_w > 0:
                peer = round(max(0, h - my_w) / (n_teams - 1) * 100, 1)
            elif viewer_in_league:
                peer = round(h / n_teams * 100, 1)
            else:
                peer = round(h / n_teams * 100, 1)
            cap['importance_peer_effective_pct'] = peer
            cap['importance_pct'] = round(100.0 * float(my_w) - float(peer), 1)

    def _event_live_points(self, gw_number: int) -> Dict[int, int]:
        """Player id → GW points from the event live feed. Empty if the feed fails."""
        try:
            data = self.get_request(
                f'{FPL_BASE}/event/{gw_number}/live/',
                f'Failed to fetch live points for gw {gw_number}',
            )
        except Exception as e:
            logger.warning(f'event live points gw={gw_number} failed: {e}')
            return {}
        points: Dict[int, int] = {}
        for element in data.get('elements') or []:
            element_id = element.get('id')
            if element_id is None:
                continue
            stats = element.get('stats') or {}
            points[int(element_id)] = int(stats.get('total_points') or 0)
        return points

    @staticmethod
    def _mark_template_captain(league_template: Dict[str, Any], captains: List[Dict[str, Any]]) -> None:
        """Flag the league's most-captained player on the template XI, when he is in it."""
        captained = [
            c for c in captains
            if isinstance((c.get('player') or {}).get('id'), int) and int(c['player']['id']) > 0
        ]
        if not captained:
            return
        top_id = int(max(captained, key=lambda c: int(c.get('count') or 0))['player']['id'])
        for row in league_template.get('players') or []:
            row['is_captain'] = int((row.get('player') or {}).get('id') or 0) == top_id

    def build_gw_summary(
        self,
        results: List[Dict[str, Any]],
        picks_by_entry: Dict[int, Dict[str, Any]],
        gw_number: int,
        captains: List[Dict[str, Any]],
        league_template: Dict[str, Any],
        transfers_by_entry: Optional[Dict[int, Tuple[List[int], List[int]]]] = None,
    ) -> Optional[Dict[str, Any]]:
        """GW scores, podium, bench points, transfer verdicts and template XI points for the summary view."""
        if not results:
            return None
        live_points = self._event_live_points(gw_number)

        def player_points(player: Dict[str, Any]) -> int:
            player_id = player.get('id')
            if isinstance(player_id, int) and player_id > 0 and player_id in live_points:
                return live_points[player_id]
            return int(player.get('event_points') or 0)

        def live_team_points(entry_data: Dict[str, Any]) -> Tuple[int, int]:
            """(GW points, bench points) from live player points; FPL's entry_history lags during a live GW.
            Automatic substitutions are only reflected once FPL processes them."""
            history = entry_data.get('entry_history') or {}
            picks = entry_data.get('picks') or []
            if not live_points or not picks:
                return int(history.get('points') or 0), int(history.get('points_on_bench') or 0)
            played = 0
            bench = 0
            for pick in picks:
                element_points = live_points.get(int(pick.get('element') or 0), 0)
                multiplier = int(pick.get('multiplier') or 0)
                if multiplier > 0:
                    played += element_points * multiplier
                elif int(pick.get('position') or 0) > 11:
                    bench += element_points
            return played - int(history.get('event_transfers_cost') or 0), bench

        def element_points(element_id: int) -> int:
            return live_points.get(element_id, 0)

        def transfer_verdict(entry_id: int) -> Optional[Dict[str, Any]]:
            """Points of players bought minus players sold, minus the hit. None when no transfers."""
            ins, outs = (transfers_by_entry or {}).get(entry_id) or ([], [])
            if not ins or not live_points:
                return None
            entry_data = picks_by_entry.get(entry_id) or {}
            history = entry_data.get('entry_history') or {}
            hit = int(history.get('event_transfers_cost') or 0)
            chip = entry_data.get('active_chip')
            moves = [
                {
                    'in': self.get_player_name(i),
                    'in_points': element_points(i),
                    'out': self.get_player_name(o),
                    'out_points': element_points(o),
                }
                for i, o in zip(ins, outs)
            ]
            gained = sum(m['in_points'] - m['out_points'] for m in moves)
            return {
                'net': gained - hit,
                'hit': hit,
                'moves': moves,
                'chip': chip if chip in ('wildcard', 'freehit') else None,
            }

        teams: List[Dict[str, Any]] = []
        for team in results:
            entry_id = int(team.get('entry') or 0)
            points, bench_points = live_team_points(picks_by_entry.get(entry_id) or {})
            teams.append({
                'entry': entry_id,
                'entry_name': team.get('entry_name') or '',
                'manager_name': team.get('player_name') or '',
                'points': points,
                'bench_points': bench_points,
                'transfers': transfer_verdict(entry_id),
            })
        if not teams:
            return None

        scores = [int(team['points']) for team in teams]
        ordered = sorted(scores)
        count = len(ordered)
        if count % 2:
            median = float(ordered[count // 2])
        else:
            median = (ordered[count // 2 - 1] + ordered[count // 2]) / 2
        average = sum(scores) / count

        def ranked(key: str) -> List[Dict[str, Any]]:
            return sorted(teams, key=lambda team: (-int(team[key]), str(team['entry_name']).lower()))

        leaders = [
            {
                'entry': team['entry'],
                'entry_name': team['entry_name'],
                'manager_name': team['manager_name'],
                'points': team['points'],
            }
            for team in ranked('points')[:3]
        ]
        def bench_entry(team: Dict[str, Any]) -> Dict[str, Any]:
            return {
                'entry': team['entry'],
                'entry_name': team['entry_name'],
                'manager_name': team['manager_name'],
                'points': team['bench_points'],
            }

        gaffer = min(teams, key=lambda team: (int(team['bench_points']), -int(team['points'])))
        sheep = max(teams, key=lambda team: (int(team['bench_points']), -int(team['points'])))
        bench_gaffer = bench_entry(gaffer)
        bench_sheep = bench_entry(sheep) if int(sheep['bench_points']) > 0 else None

        def verdict_entry(pick_best: bool) -> Optional[Dict[str, Any]]:
            """Best (or worst) transfer net; ties collapse to 'N Teams'. None unless net is > 0 (or < 0)."""
            movers = [t for t in teams if t['transfers'] is not None]
            if not movers:
                return None
            pick = max if pick_best else min
            target = int(pick(t['transfers']['net'] for t in movers))
            if (pick_best and target <= 0) or (not pick_best and target >= 0):
                return None
            top = [t for t in movers if int(t['transfers']['net']) == target]
            if len(top) > 1:
                return {
                    'entry': 0, 'entry_name': f'{len(top)} Teams', 'manager_name': '',
                    'points': target, 'hit': 0, 'moves': [], 'chip': None,
                }
            team = top[0]
            return {
                'entry': team['entry'],
                'entry_name': team['entry_name'],
                'manager_name': team['manager_name'],
                'points': target,
                'hit': team['transfers']['hit'],
                'moves': team['transfers']['moves'],
                'chip': team['transfers']['chip'],
            }

        worst_team = min(teams, key=lambda team: (int(team['points']), str(team['entry_name']).lower()))

        template_points = 0
        for row in league_template.get('players') or []:
            player = row.get('player') or {}
            pts = player_points(player) * (2 if row.get('is_captain') else 1)
            row['gw_points'] = pts
            template_points += pts

        for captain in captains:
            player = captain.get('player') or {}
            captain['gw_points'] = player_points(player) if isinstance(player.get('id'), int) and int(player.get('id')) > 0 else 0

        return {
            'leaders': leaders,
            'bench_gaffer': bench_gaffer,
            'bench_sheep': bench_sheep,
            'transfer_hero': verdict_entry(True),
            'transfer_flop': verdict_entry(False),
            'worst_team': {
                'entry': worst_team['entry'],
                'entry_name': worst_team['entry_name'],
                'manager_name': worst_team['manager_name'],
                'points': worst_team['points'],
            },
            'scores': ordered,
            'best': max(scores),
            'worst': min(scores),
            'median': round(median, 1),
            'avg': round(average, 1),
            'template_gw_points': template_points,
        }

    def get_league_all(
        self,
        league_id: int,
        gw_number: int,
        excluded_ids: Optional[List[int]] = None,
        excluded_team_ids: Optional[List[int]] = None,
        viewer_entry_id: Optional[int] = None,
    ) -> Dict[str, Any]:
        logger.info(f'league_id={league_id} gw={gw_number} started')
        start = time.time()
        results = self.get_league(league_id)['standings']['results']
        total_teams = len(results)
        entry_ids = [int(r['entry']) for r in results]
        picks_by_entry = self._fetch_league_gw_picks_batch(entry_ids, gw_number)
        viewer_in_league: bool = False
        if viewer_entry_id is not None:
            viewer_in_league = any(int(r.get('entry', 0)) == int(viewer_entry_id) for r in results)
        captains, xi_sets, starts_counts = self._league_captains_with_xi_sets(
            league_id, gw_number, excluded_ids, excluded_team_ids, results=results, picks_by_entry=picks_by_entry
        )
        self._apply_importance_for_starts_league(
            captains, results, gw_number, viewer_entry_id, viewer_in_league
        )
        chips = self.get_league_chips(league_id, gw_number, results=results, picks_by_entry=picks_by_entry)
        transfers = self.get_league_transfer_stats(league_id, gw_number, results=results)

        league_template = self.build_league_template_xi(starts_counts, total_teams)
        self._mark_template_captain(league_template, captains)

        indexed = sorted(enumerate(results), key=lambda t: int(t[1].get('rank', 10**9)))
        top_idx = [i for i, _ in indexed[:10]]
        xi_top10 = [xi_sets[i] for i in top_idx if i < len(xi_sets)]
        xi_jaccard_league = self._mean_pairwise_jaccard(xi_sets)
        xi_jaccard_top10 = self._mean_pairwise_jaccard(xi_top10) if len(xi_top10) >= 2 else 0.0

        templatiness_ctx: Dict[str, Any] = {
            'xi_jaccard_avg_league': xi_jaccard_league,
            'xi_jaccard_avg_top10': xi_jaccard_top10,
            'template_formation': league_template.get('formation', ''),
            'template_players': [
                (r.get('player') or {}).get('web_name', '')
                for r in (league_template.get('players') or [])[:11]
            ],
        }

        interest: Optional[Dict[str, Any]] = None
        try:
            logger.info(f'league_id={league_id} gw={gw_number} generating AI interest score')
            interest = generate_gw_interest_score(
                captains, chips, total_teams, gw_number,
                templatiness_ctx=templatiness_ctx, transfers=transfers,
            )
            logger.info(f'league_id={league_id} gw={gw_number} interest score={interest.get("total_interest_score")}')
        except Exception as e:
            logger.warning(f'league_id={league_id} gw={gw_number} AI interest score failed: {e}')
            interest = compute_interest_score_fallback(
                captains, chips, total_teams, gw_number,
                templatiness_ctx=templatiness_ctx, transfers=transfers,
            )

        elapsed = (time.time() - start) * 1000
        logger.info(f'league_id={league_id} gw={gw_number} done in {elapsed:.0f}ms')
        captain_multiplier_total: int = sum(int(c.get('multiplier_sum') or 0) for c in captains)
        return {
            'captains': captains,
            'chips': chips,
            'transfers': transfers,
            'interest': interest,
            'total_teams': total_teams,
            'captain_multiplier_total': captain_multiplier_total,
            'viewer_in_league': viewer_in_league,
            'league_template': league_template,
            'templatiness': {
                'xi_jaccard_avg_league': xi_jaccard_league,
                'xi_jaccard_avg_top10': xi_jaccard_top10,
            },
        }

    def get_league_summary(
        self,
        league_id: int,
        gw_number: int,
        excluded_ids: Optional[List[int]] = None,
        excluded_team_ids: Optional[List[int]] = None,
    ) -> Dict[str, Any]:
        logger.info(f'summary league_id={league_id} gw={gw_number} started')
        start = time.time()
        results = self.get_league(league_id)['standings']['results']
        total_teams = len(results)
        entry_ids = [int(r['entry']) for r in results]
        picks_by_entry = self._fetch_league_gw_picks_batch(entry_ids, gw_number)
        captains, xi_sets, starts_counts = self._league_captains_with_xi_sets(
            league_id, gw_number, excluded_ids, excluded_team_ids, results=results, picks_by_entry=picks_by_entry
        )
        league_template = self.build_league_template_xi(starts_counts, total_teams)
        self._mark_template_captain(league_template, captains)
        transfers_by_entry: Dict[int, Tuple[List[int], List[int]]] = {}
        with ThreadPoolExecutor(max_workers=min(12, max(1, len(entry_ids)))) as pool:
            futures = {pool.submit(self._gw_transfer_element_ids, eid, gw_number): eid for eid in entry_ids}
            for fut in as_completed(futures):
                transfers_by_entry[futures[fut]] = fut.result()
        gw_summary = self.build_gw_summary(
            results, picks_by_entry, gw_number, captains, league_template, transfers_by_entry
        )

        elapsed = (time.time() - start) * 1000
        logger.info(f'summary league_id={league_id} gw={gw_number} done in {elapsed:.0f}ms')
        return {
            'captains': captains,
            'total_teams': total_teams,
            'league_template': league_template,
            'templatiness': {
                'xi_jaccard_avg_league': self._mean_pairwise_jaccard(xi_sets),
                'xi_jaccard_avg_top10': 0.0,
            },
            'gw_summary': gw_summary,
        }


if __name__ == '__main__':
    fpl_service: FPLService = FPLService.get_instance()
    # print(fpl_service.get_entry(148100))
    # caps = fpl_service.get_league_captains(126176, 7)
    league_insights = fpl_service.get_league_insights(126176, 9)
    print(league_insights)
