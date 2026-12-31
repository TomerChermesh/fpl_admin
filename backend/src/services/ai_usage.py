"""Daily count of OpenAI calls and tokens, so the admin site can show how much the AI summaries use.

One document per UTC day in the `ai_usage` collection: {_id: 'YYYY-MM-DD', calls, input, output, models: {name: calls}}.
Counting never breaks a request: if Mongo is down or the write fails, the call simply isn't counted.
"""
from datetime import datetime, timedelta, timezone
from typing import Any, Dict, List

from src.db import get_collection_if_available
from src.logger import AppLogger

logger = AppLogger.get()
COLLECTION = 'ai_usage'


def record_usage(model: str, usage: Dict[str, Any] | None) -> None:
    if not usage:
        return
    try:
        collection = get_collection_if_available(COLLECTION)
        if collection is None:
            return
        day = datetime.now(timezone.utc).date().isoformat()
        collection.update_one(
            {'_id': day},
            {'$inc': {
                'calls': 1,
                'input': int(usage.get('prompt_tokens') or 0),
                'output': int(usage.get('completion_tokens') or 0),
                f'models.{model.replace(".", "_")}': 1,
            }},
            upsert=True,
        )
    except Exception as e:  # counting must never fail the request
        logger.warning(f'AI usage not recorded: {e}')


def usage_by_day(days: int) -> List[Dict[str, Any]]:
    collection = get_collection_if_available(COLLECTION)
    if collection is None:
        return []
    since = (datetime.now(timezone.utc).date() - timedelta(days=days - 1)).isoformat()
    rows = collection.find({'_id': {'$gte': since}}).sort('_id', 1)
    return [{'day': r['_id'], 'calls': r.get('calls', 0), 'input': r.get('input', 0), 'output': r.get('output', 0), 'models': r.get('models', {})} for r in rows]
