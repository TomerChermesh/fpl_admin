"""Web push: a reminder an hour after each gameweek deadline, and one when the gameweek's games are all done."""
import json
import os
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List, Optional

from src.db import get_collection_if_available
from src.logger import AppLogger

logger = AppLogger.get()

SUBSCRIPTIONS = 'push_subscriptions'
DISPATCHES = 'push_dispatches'

# Sent this long after the FPL deadline, when every team's picks are public
DELAY_AFTER_DEADLINE = timedelta(hours=1)
# A missed run can still send for a while; after that the reminder is stale and skipped
SEND_WINDOW = timedelta(hours=3)


CONFIG = 'push_config'


def _b64url(raw: bytes) -> str:
    import base64
    return base64.urlsafe_b64encode(raw).rstrip(b'=').decode()


def _generate_keys() -> Dict[str, str]:
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec

    key = ec.generate_private_key(ec.SECP256R1())
    return {
        'private': _b64url(key.private_numbers().private_value.to_bytes(32, 'big')),
        'public': _b64url(key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)),
    }


def _keys() -> Optional[Dict[str, str]]:
    """
    The VAPID key pair. Config vars win when set; otherwise the server makes a pair once and keeps it
    in MongoDB, so push works with nothing to set up. None when neither is available.
    """
    env_pub = (os.getenv('VAPID_PUBLIC_KEY') or '').strip()
    env_priv = (os.getenv('VAPID_PRIVATE_KEY') or '').strip()
    if env_pub and env_priv:
        return {'public': env_pub, 'private': env_priv}
    collection = get_collection_if_available(CONFIG)
    if collection is None:
        return None
    # $setOnInsert keeps the first pair if two servers race to create one
    collection.update_one({'_id': 'vapid'}, {'$setOnInsert': _generate_keys()}, upsert=True)
    doc = collection.find_one({'_id': 'vapid'})
    return {'public': doc['public'], 'private': doc['private']} if doc else None


def vapid_public_key() -> Optional[str]:
    keys = _keys()
    return keys['public'] if keys else None


def _vapid_private_key() -> Optional[str]:
    keys = _keys()
    return keys['private'] if keys else None


def _vapid_subject() -> str:
    # Push services use this to reach the sender about problems; a mailto: or the site's address
    return (os.getenv('VAPID_SUBJECT') or '').strip() or 'https://fpl.tomerchermesh.com'


def is_configured() -> bool:
    return _keys() is not None


def parse_deadline(value: Optional[str]) -> Optional[datetime]:
    if not value:
        return None
    try:
        return datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError:
        return None


def due_gameweek(events: List[Dict[str, Any]], now: datetime) -> Optional[Dict[str, Any]]:
    """
    The gameweek whose reminder is due now: its deadline passed between 1 and 4 hours ago.
    Returns None when no reminder is due.
    """
    for event in events:
        deadline = parse_deadline(event.get('deadline_time'))
        if deadline is None:
            continue
        send_at = deadline + DELAY_AFTER_DEADLINE
        if send_at <= now < send_at + SEND_WINDOW:
            return event
    return None


def finished_gameweek(events: List[Dict[str, Any]], now: datetime) -> Optional[Dict[str, Any]]:
    """
    The gameweek whose "all games done" notification is due: the current gameweek, once FPL marks it
    finished, and only until the next deadline (after that the news is stale).
    """
    current = next((e for e in events if e.get('is_current')), None)
    if not current or not current.get('finished'):
        return None
    following = next((e for e in events if e.get('id') == int(current.get('id', 0)) + 1), None)
    next_deadline = parse_deadline(following.get('deadline_time')) if following else None
    if next_deadline is not None and now >= next_deadline:
        return None
    return current


TOPICS = ('deadline', 'results')


def _clean_topics(topics: Optional[Dict[str, Any]]) -> Dict[str, bool]:
    topics = topics or {}
    return {t: bool(topics.get(t, True)) for t in TOPICS}


def save_subscription(subscription: Dict[str, Any], user_agent: str) -> None:
    collection = get_collection_if_available(SUBSCRIPTIONS)
    if collection is None:
        raise RuntimeError('mongo_unavailable')
    now = datetime.now(timezone.utc)
    collection.update_one(
        {'endpoint': subscription['endpoint']},
        {
            '$set': {
                'keys': subscription['keys'],
                'topics': _clean_topics(subscription.get('topics')),
                'user_agent': user_agent[:200],
                'updated_at': now,
            },
            '$setOnInsert': {'created_at': now},
        },
        upsert=True,
    )


def delete_subscription(endpoint: str) -> None:
    collection = get_collection_if_available(SUBSCRIPTIONS)
    if collection is None:
        raise RuntimeError('mongo_unavailable')
    collection.delete_one({'endpoint': endpoint})


def _message(topic: str, gw: int) -> Dict[str, str]:
    if topic == 'results':
        return {
            'title': f'GW{gw} is done',
            'body': "Every game is played. See how your league's captains, chips and transfers worked out.",
            'url': '/home',
            'tag': f'results-gw{gw}',
        }
    return {
        'title': f'GW{gw} teams are locked',
        'body': "Your league's captains, chips and transfers are ready to see.",
        'url': '/home',
        'tag': f'deadline-gw{gw}',
    }


def send_deadline_reminder(gw: int) -> Dict[str, int]:
    return send_notification('deadline', gw)


def send_notification(topic: str, gw: int) -> Dict[str, int]:
    """Sends one topic's GW notification to its subscribers once. Safe to call again: one already sent is skipped."""
    from pywebpush import WebPushException, webpush

    subs = get_collection_if_available(SUBSCRIPTIONS)
    dispatches = get_collection_if_available(DISPATCHES)
    if subs is None or dispatches is None:
        raise RuntimeError('mongo_unavailable')

    # Claim the GW first so two overlapping runs can't both send it
    claimed = dispatches.update_one(
        {'gw': gw, 'topic': topic},
        {'$setOnInsert': {'gw': gw, 'topic': topic, 'started_at': datetime.now(timezone.utc)}},
        upsert=True,
    )
    if claimed.upserted_id is None:
        return {'sent': 0, 'removed': 0, 'failed': 0, 'skipped': 1}

    payload = json.dumps(_message(topic, gw))
    private_key = _vapid_private_key()
    sent = removed = failed = 0
    # Older subscriptions have no topics saved: they get everything
    audience = {'$or': [{f'topics.{topic}': True}, {'topics': {'$exists': False}}]}
    for doc in subs.find(audience, {'endpoint': 1, 'keys': 1}):
        try:
            webpush(
                subscription_info={'endpoint': doc['endpoint'], 'keys': doc['keys']},
                data=payload,
                vapid_private_key=private_key,
                vapid_claims={'sub': _vapid_subject()},
                ttl=3 * 60 * 60,
            )
            sent += 1
        except WebPushException as e:
            status = getattr(e.response, 'status_code', None)
            if status in (404, 410):
                # The browser dropped this subscription (app removed, permission revoked)
                subs.delete_one({'_id': doc['_id']})
                removed += 1
            else:
                failed += 1
                logger.warning(f'push failed ({status}): {e}')

    dispatches.update_one(
        {'gw': gw, 'topic': topic},
        {'$set': {'finished_at': datetime.now(timezone.utc), 'sent': sent, 'removed': removed, 'failed': failed}},
    )
    logger.info(f'GW{gw} {topic}: sent {sent}, removed {removed}, failed {failed}')
    return {'sent': sent, 'removed': removed, 'failed': failed, 'skipped': 0}
