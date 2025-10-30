from fastapi import APIRouter, HTTPException

from src.services.fpl_service import FPLService

router: APIRouter = APIRouter(prefix='/fpl', tags=['fpl'])
fpl_service: FPLService = FPLService.get_instance()


@router.get('/entry/{team_id}')
def get_entry(team_id: int):
    try:
        return fpl_service.get_entry(team_id)
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))


@router.get('/captains/{league_id}/{gw_number}')
def get_league_captains(league_id: int, gw_number: int):
    try:
        return fpl_service.get_league_captains(league_id, gw_number)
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
