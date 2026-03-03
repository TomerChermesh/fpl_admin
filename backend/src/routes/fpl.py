from fastapi import APIRouter, HTTPException, Query, Response
from typing import List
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


@router.get('/shirt/{team_code}')
async def get_shirt(team_code: int):
    fpl_shirt_url = f'https://fantasy.premierleague.com/dist/img/shirts/standard/shirt_{team_code}-66.png'
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.get(fpl_shirt_url, timeout=10.0)
            if response.status_code != 200:
                raise HTTPException(status_code=404, detail='Shirt not found')
            
            return Response(
                content=response.content, 
                media_type='image/png',
                headers={
                    'Access-Control-Allow-Origin': '*',
                    'Cache-Control': 'public, max-age=86400'
                }
            )
        except Exception as e:
            raise HTTPException(status_code=502, detail=str(e))

