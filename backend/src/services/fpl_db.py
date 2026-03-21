import re
from src.db import get_collection


def search_entries(name: str, limit: int = 20) -> list[dict]:
    col = get_collection('fpl_users')
    regex = re.compile(re.escape(name.strip()), re.IGNORECASE)
    docs = col.find(
        {'$or': [{'team_name': regex}, {'team_manager_name': regex}]},
        {'_id': 0, 'team_id': 1, 'team_name': 1, 'team_manager_name': 1},
        limit=limit,
    )
    return [
        {'entry': d['team_id'], 'entry_name': d['team_name'], 'player_name': d['team_manager_name']}
        for d in docs
    ]


def entries_cached() -> bool:
    return get_collection('fpl_users').estimated_document_count() > 0


def get_shirt_data(team_id: int) -> bytes | None:
    doc = get_collection('shirts').find_one({'team_id': team_id}, {'_id': 0, 'image_data': 1})
    return bytes(doc['image_data']) if doc and doc.get('image_data') else None


def get_all_shirt_data() -> dict[int, bytes]:
    docs = get_collection('shirts').find(
        {'image_data': {'$exists': True}},
        {'_id': 0, 'team_id': 1, 'image_data': 1},
    )
    return {doc['team_id']: bytes(doc['image_data']) for doc in docs}
