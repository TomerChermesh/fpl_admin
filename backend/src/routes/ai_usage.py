import hmac
import os

from fastapi import APIRouter, Header, HTTPException, Query

from src.services.ai_usage import usage_by_day

router: APIRouter = APIRouter(tags=['admin'])


@router.get('/admin/ai-usage')
def ai_usage(days: int = Query(30, ge=1, le=120), x_usage_key: str = Header('')) -> dict:
    """OpenAI calls and tokens per day, for admin.tomerchermesh.com. Needs the USAGE_KEY shared with that site."""
    expected = os.getenv('USAGE_KEY', '').strip()
    # Without a key set, the endpoint doesn't exist; a wrong key gets the same answer
    if not expected or not hmac.compare_digest(x_usage_key.strip(), expected):
        raise HTTPException(status_code=404, detail='not_found')
    return {'app': 'fpl', 'provider': 'OpenAI', 'days': usage_by_day(days)}
