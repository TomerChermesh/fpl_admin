import hmac
import os
from datetime import datetime, timezone
from typing import Dict, Optional

from fastapi import APIRouter, Header, HTTPException, Request
from pydantic import BaseModel

from src.logger import AppLogger
from src.services import push_service
from src.services.fpl_service import FPLService

logger = AppLogger.get()
router: APIRouter = APIRouter(prefix='/notifications', tags=['notifications'])


class SubscriptionKeys(BaseModel):
    p256dh: str
    auth: str


class Topics(BaseModel):
    deadline: bool = True
    results: bool = True


class SubscriptionIn(BaseModel):
    endpoint: str
    keys: SubscriptionKeys
    topics: Optional[Topics] = None


class UnsubscribeIn(BaseModel):
    endpoint: str


def _require_configured() -> None:
    if not push_service.is_configured():
        raise HTTPException(status_code=503, detail='push_not_configured')


@router.get('/public-key')
def public_key() -> Dict[str, str]:
    """The VAPID public key the browser needs to subscribe."""
    _require_configured()
    return {'key': push_service.vapid_public_key() or ''}


@router.post('/subscribe')
def subscribe(body: SubscriptionIn, request: Request) -> Dict[str, bool]:
    """Stores a browser's push subscription. No FPL team or personal detail is kept with it."""
    _require_configured()
    if not body.endpoint.startswith('https://'):
        raise HTTPException(status_code=400, detail='bad_endpoint')
    try:
        push_service.save_subscription(body.model_dump(), request.headers.get('user-agent', ''))
    except RuntimeError:
        raise HTTPException(status_code=503, detail='mongo_unavailable')
    return {'ok': True}


@router.post('/unsubscribe')
def unsubscribe(body: UnsubscribeIn) -> Dict[str, bool]:
    try:
        push_service.delete_subscription(body.endpoint)
    except RuntimeError:
        raise HTTPException(status_code=503, detail='mongo_unavailable')
    return {'ok': True}


@router.post('/dispatch')
def dispatch(x_cron_secret: str = Header(default='')) -> Dict[str, object]:
    """
    Called on a schedule (GitHub Actions). Sends, once per gameweek each: the reminder an hour after
    the deadline, and the "all games done" notification once FPL marks the gameweek finished.
    Does nothing at any other time, and never sends the same one twice, so it needs no secret;
    NOTIFY_CRON_SECRET, when set, is still required.
    """
    secret = (os.getenv('NOTIFY_CRON_SECRET') or '').strip()
    if secret and not hmac.compare_digest(x_cron_secret, secret):
        raise HTTPException(status_code=401, detail='unauthorized')
    _require_configured()

    events = FPLService.get_instance().get_bootstrap_static().get('events', [])
    now = datetime.now(timezone.utc)
    out: Dict[str, object] = {}
    try:
        deadline_event = push_service.due_gameweek(events, now)
        if deadline_event is not None:
            out['deadline'] = {'gw': deadline_event['id'], **push_service.send_notification('deadline', int(deadline_event['id']))}
        finished_event = push_service.finished_gameweek(events, now)
        if finished_event is not None:
            out['results'] = {'gw': finished_event['id'], **push_service.send_notification('results', int(finished_event['id']))}
    except RuntimeError:
        raise HTTPException(status_code=503, detail='mongo_unavailable')
    return out or {'due': None}
