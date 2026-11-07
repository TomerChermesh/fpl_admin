from fastapi import APIRouter, HTTPException, Query
from typing import List, Optional

from src.db import MongoUnavailableError
from src.services.fpl_service import FPLService
from src.logger import AppLogger

logger = AppLogger.get()
router: APIRouter = APIRouter(prefix='/fpl', tags=['fpl'])
fpl_service: FPLService = FPLService.get_instance()


@router.get('/search-by-name')
def search_by_name(name: str = Query(..., min_length=2)):
    logger.info(f'GET /search-by-name name="{name}"')
    try:
        return fpl_service.search_entries_by_name(name)
    except MongoUnavailableError as e:
        logger.warning(f'/search-by-name mongo unavailable: {e}')
        raise HTTPException(status_code=503, detail='mongo_unavailable')
    except Exception as e:
        logger.error(f'/search-by-name failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/league-entries/{league_id}')
def get_league_entries(league_id: int):
    logger.info(f'GET /league-entries/{league_id}')
    try:
        return fpl_service.get_league_entries(league_id)
    except RuntimeError as e:
        logger.error(f'/league-entries/{league_id} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/entry/{team_id}')
def get_entry(team_id: int):
    logger.info(f'GET /entry/{team_id}')
    try:
        return fpl_service.get_entry(team_id)
    except RuntimeError as e:
        logger.error(f'/entry/{team_id} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/picks/{team_id}/{gw_number}')
def get_entry_picks(team_id: int, gw_number: int):
    logger.info(f'GET /picks/{team_id}/{gw_number}')
    try:
        picks = fpl_service.get_entry_picks_with_multipliers(team_id, gw_number)
        element_ids = [p['element'] for p in picks]
        return {'picks': picks, 'element_ids': element_ids}
    except RuntimeError as e:
        logger.error(f'/picks/{team_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/players')
def get_players():
    logger.info('GET /players')
    try:
        return fpl_service.get_players_summary()
    except RuntimeError as e:
        logger.error(f'/players failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/teams')
def get_teams():
    logger.info('GET /teams')
    try:
        return fpl_service.get_teams_summary()
    except RuntimeError as e:
        logger.error(f'/teams failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/captains/{league_id}/{gw_number}')
def get_league_captains(
    league_id: int,
    gw_number: int,
    excluded: List[int] = Query(default=[]),
    excluded_teams: List[int] = Query(default=[]),
):
    logger.info(f'GET /captains/{league_id}/{gw_number} excluded={excluded} excluded_teams={excluded_teams}')
    try:
        return fpl_service.get_league_captains(league_id, gw_number, excluded, excluded_teams)
    except RuntimeError as e:
        logger.error(f'/captains/{league_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/chips/{league_id}/{gw_number}')
def get_league_chips(league_id: int, gw_number: int):
    logger.info(f'GET /chips/{league_id}/{gw_number}')
    try:
        return fpl_service.get_league_chips(league_id, gw_number)
    except RuntimeError as e:
        logger.error(f'/chips/{league_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/transfers/{league_id}/{gw_number}')
def get_league_transfer_stats(league_id: int, gw_number: int):
    logger.info(f'GET /transfers/{league_id}/{gw_number}')
    try:
        return fpl_service.get_league_transfer_stats(league_id, gw_number)
    except RuntimeError as e:
        logger.error(f'/transfers/{league_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/insights/{league_id}/{gw_number}')
def get_league_insights(league_id: int, gw_number: int):
    logger.info(f'GET /insights/{league_id}/{gw_number}')
    try:
        return fpl_service.get_league_insights(league_id, gw_number)
    except RuntimeError as e:
        logger.error(f'/insights/{league_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/summary/{league_id}/{gw_number}')
def get_league_summary(
    league_id: int,
    gw_number: int,
    excluded: List[int] = Query(default=[]),
    excluded_teams: List[int] = Query(default=[]),
):
    logger.info(f'GET /summary/{league_id}/{gw_number} excluded={excluded} excluded_teams={excluded_teams}')
    try:
        return fpl_service.get_league_summary(league_id, gw_number, excluded, excluded_teams)
    except RuntimeError as e:
        logger.error(f'/summary/{league_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/all/{league_id}/{gw_number}')
def get_league_all(
    league_id: int,
    gw_number: int,
    excluded: List[int] = Query(default=[]),
    excluded_teams: List[int] = Query(default=[]),
    viewer_entry: Optional[int] = Query(default=None),
):
    logger.info(
        f'GET /all/{league_id}/{gw_number} excluded={excluded} excluded_teams={excluded_teams} '
        f'viewer_entry={viewer_entry}'
    )
    try:
        return fpl_service.get_league_all(
            league_id, gw_number, excluded, excluded_teams, viewer_entry_id=viewer_entry
        )
    except RuntimeError as e:
        logger.error(f'/all/{league_id}/{gw_number} failed: {e}')
        raise HTTPException(status_code=502, detail=str(e))
