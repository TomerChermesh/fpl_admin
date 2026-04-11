from fastapi import APIRouter, HTTPException, Query
from typing import List

from src.services.fpl_service import FPLService

router: APIRouter = APIRouter(prefix='/fpl', tags=['fpl'])
fpl_service: FPLService = FPLService.get_instance()


@router.get('/search-by-name')
def search_by_name(name: str = Query(..., min_length=2)):
    try:
        return fpl_service.search_entries_by_name(name)
    except Exception as e:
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


@router.get('/teams')
def get_teams():
    try:
        return fpl_service.get_teams_summary()
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/captains/{league_id}/{gw_number}')
def get_league_captains(
    league_id: int,
    gw_number: int,
    excluded: List[int] = Query(default=[]),
    excluded_teams: List[int] = Query(default=[]),
):
    try:
        return fpl_service.get_league_captains(league_id, gw_number, excluded, excluded_teams)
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


@router.get('/all/{league_id}/{gw_number}')
def get_league_all(
    league_id: int,
    gw_number: int,
    excluded: List[int] = Query(default=[]),
    excluded_teams: List[int] = Query(default=[]),
):
    try:
        return fpl_service.get_league_all(league_id, gw_number, excluded, excluded_teams)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))
