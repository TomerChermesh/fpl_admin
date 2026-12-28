import hashlib
import os
from datetime import datetime, timedelta, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from src.db import get_collection_if_available
from src.logger import AppLogger

logger = AppLogger.get()
router: APIRouter = APIRouter(tags=['feedback'])

MAX_MESSAGE = 1000
PER_DAY = 10


class FeedbackIn(BaseModel):
    message: str = ''
    league_id: Optional[int] = None
    gw: Optional[int] = None
    # Left empty by people; bots fill it in
    website: str = ''


def _client_ip(request: Request) -> str:
    # Heroku's router puts the visitor's address first in X-Forwarded-For
    forwarded = request.headers.get('x-forwarded-for', '')
    if forwarded:
        return forwarded.split(',')[0].strip()
    return request.client.host if request.client else 'unknown'


def sender_hash(ip: str, day: str) -> str:
    """Salted hash of the IP and the day, only for rate limiting; can't be turned back into the IP."""
    salt = os.getenv('FEEDBACK_SALT', 'fpl-admin')
    return hashlib.sha256(f'{ip}|{day}|{salt}'.encode()).hexdigest()


@router.post('/feedback')
def send_feedback(body: FeedbackIn, request: Request) -> dict:
    """Stores a short note from the feedback form. No name, email or FPL team is kept."""
    if body.website.strip():
        return {'ok': True}
    message = body.message.strip()[:MAX_MESSAGE]
    if not message:
        raise HTTPException(status_code=400, detail='empty')

    collection = get_collection_if_available('feedback')
    if collection is None:
        raise HTTPException(status_code=503, detail='mongo_unavailable')

    now = datetime.now(timezone.utc)
    sender = sender_hash(_client_ip(request), now.date().isoformat())
    recent = collection.count_documents({'sender': sender, 'created_at': {'$gte': now - timedelta(days=1)}})
    if recent >= PER_DAY:
        raise HTTPException(status_code=429, detail='too_many')

    collection.insert_one({
        'created_at': now,
        'message': message,
        'league_id': body.league_id,
        'gw': body.gw,
        'sender': sender,
    })
    logger.info('feedback stored')
    return {'ok': True}
