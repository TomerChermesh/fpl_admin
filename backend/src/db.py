import os
import certifi
from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.collection import Collection
from pymongo.database import Database

load_dotenv()

MONGO_URI: str = os.getenv('MONGO_URI', 'mongodb://localhost:27017')
DB_NAME: str = os.getenv('MONGO_DB', 'fpl')

_client: MongoClient | None = None


def get_client() -> MongoClient:
    global _client
    if _client is None:
        _client = MongoClient(
            MONGO_URI,
            tls=True,
            tlsCAFile=certifi.where(),
            serverSelectionTimeoutMS=10_000,
        )
    return _client


def get_db() -> Database:
    return get_client()[DB_NAME]


def get_collection(name: str) -> Collection:
    return get_db()[name]
