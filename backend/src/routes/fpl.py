import base64
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response
from typing import List

from src.services.fpl_service import FPLService
from src.services.fpl_db import get_shirt_data, get_all_shirt_data, search_entries, entries_cached

router: APIRouter = APIRouter(prefix='/fpl', tags=['fpl'])
fpl_service: FPLService = FPLService.get_instance()

_shirt_cache: dict[int, bytes] = {}


def _get_shirt(team_id: int) -> bytes | None:
    if team_id not in _shirt_cache:
        data = get_shirt_data(team_id)
        if data:
            _shirt_cache[team_id] = data
    return _shirt_cache.get(team_id)


@router.get('/search-by-name')
async def search_by_name(name: str = Query(..., min_length=2)):
    try:
        if entries_cached():
            return search_entries(name)
        return await fpl_service.search_entries_by_name(name)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/league-entries/{league_id}')
def get_league_entries(league_id: int):
    try:
        return fpl_service.get_league_entries(league_id)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/entry/{team_id}')
def get_entry(team_id: int):
    try:
        return fpl_service.get_entry(team_id)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/players')
def get_players():
    try:
        return fpl_service.get_players_summary()
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/captains/{league_id}/{gw_number}')
def get_league_captains(league_id: int, gw_number: int, excluded: List[int] = Query(default=[])):
    try:
        return fpl_service.get_league_captains(league_id, gw_number, excluded)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/chips/{league_id}/{gw_number}')
def get_league_chips(league_id: int, gw_number: int):
    try:
        return fpl_service.get_league_chips(league_id, gw_number)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/insights/{league_id}/{gw_number}')
def get_league_insights(league_id: int, gw_number: int):
    try:
        return fpl_service.get_league_insights(league_id, gw_number)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/shirt/{team_id}')
def get_shirt(team_id: int):
    data = _get_shirt(team_id)
    if not data:
        raise HTTPException(status_code=404, detail='Shirt not found')
    return Response(
        content=data,
        media_type='image/png',
        headers={'Cache-Control': 'public, max-age=86400'},
    )


@router.get('/shirts')
def get_all_shirts():
    all_data = get_all_shirt_data()
    _shirt_cache.update(all_data)
    return {
        str(tid): f'data:image/png;base64,{base64.b64encode(data).decode()}'
        for tid, data in all_data.items()
    }
