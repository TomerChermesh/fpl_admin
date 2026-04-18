import os

import certifi
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.collection import Collection

load_dotenv()

_client: MongoClient | None = None


def get_collection(name: str) -> Collection:
    global _client
    if _client is None:
        _client = MongoClient(os.getenv('MONGO_URI'), tls=True, tlsCAFile=certifi.where())
    return _client[os.getenv('MONGO_DB', 'fpl')][name]
