from fastapi import APIRouter, HTTPException, Query
from typing import List

from src.services.fpl_service import FPLService

router: APIRouter = APIRouter(prefix='/fpl', tags=['fpl'])
fpl_service: FPLService = FPLService.get_instance()


@router.get('/search-by-name')
async def search_by_name(name: str = Query(..., min_length=2)):
    try:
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


@router.get('/transfers/{league_id}/{gw_number}')
def get_league_transfer_stats(league_id: int, gw_number: int):
    try:
        return fpl_service.get_league_transfer_stats(league_id, gw_number)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/insights/{league_id}/{gw_number}')
def get_league_insights(league_id: int, gw_number: int):
    try:
        return fpl_service.get_league_insights(league_id, gw_number)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
