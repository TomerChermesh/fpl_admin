from src.db import get_collection


def get_shirt_data(team_id: int) -> bytes | None:
    doc = get_collection('shirts').find_one({'team_id': team_id}, {'_id': 0, 'image_data': 1})
    return bytes(doc['image_data']) if doc and doc.get('image_data') else None


def get_all_shirt_data() -> dict[int, bytes]:
    docs = get_collection('shirts').find(
        {'image_data': {'$exists': True}},
        {'_id': 0, 'team_id': 1, 'image_data': 1},
    )
    return {doc['team_id']: bytes(doc['image_data']) for doc in docs}
