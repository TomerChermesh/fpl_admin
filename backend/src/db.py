import os
from typing import Optional

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.collection import Collection

from src.logger import AppLogger

load_dotenv()

logger = AppLogger.get()

_client: MongoClient | None = None
_mongo_available: Optional[bool] = None


class MongoUnavailableError(Exception):
    """Raised when MongoDB is required but not reachable."""


def is_mongo_available() -> bool:
    """Ping Mongo once; cache result for the process lifetime."""
    global _client, _mongo_available
    if _mongo_available is not None:
        return _mongo_available

    uri = (os.getenv('MONGO_URI') or '').strip()
    if not uri:
        logger.warning('MONGO_URI not set — MongoDB features disabled')
        _mongo_available = False
        return False

    try:
        if _client is None:
            _client = MongoClient(
                uri,
                tlsAllowInvalidCertificates=True,
                serverSelectionTimeoutMS=3000,
                connectTimeoutMS=3000,
            )
        _client.admin.command('ping')
        _mongo_available = True
        logger.info('MongoDB connection OK')
    except Exception as e:
        logger.warning(f'MongoDB unavailable: {e}')
        _client = None
        _mongo_available = False

    return _mongo_available


def get_collection(name: str) -> Collection:
    if not is_mongo_available():
        raise MongoUnavailableError('MongoDB is unavailable')
    assert _client is not None
    return _client[os.getenv('MONGO_DB', 'fpl')][name]


def get_collection_if_available(name: str) -> Optional[Collection]:
    """Return a collection or None when MongoDB is down (no exception)."""
    if not is_mongo_available():
        return None
    try:
        return get_collection(name)
    except MongoUnavailableError:
        return None
