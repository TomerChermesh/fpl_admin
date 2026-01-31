from fastapi import APIRouter, HTTPException, Response
import httpx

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


@router.get('/shirt/{team_code}')
async def get_shirt(team_code: int):
    try:
        shirt_url = f'https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_{team_code}-66.png'
        async with httpx.AsyncClient() as client:
            fpl_response = await client.get(shirt_url)
            if fpl_response.status_code != 200:
                raise HTTPException(status_code=404, detail='Shirt not found')

            return Response(content=fpl_response.content, media_type='image/png')

    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Failed to fetch shirt: {str(e)}')

