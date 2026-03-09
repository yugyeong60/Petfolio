from fastapi import APIRouter
from app.services.vector_service import vector_service

router = APIRouter()


def _serialize_result(result: dict) -> dict:
    serialized = dict(result)

    embeddings = serialized.get("embeddings")
    if embeddings is not None:
        serialized["embeddings"] = [
            emb.tolist() if hasattr(emb, "tolist") else list(emb)
            for emb in embeddings
        ]

    return serialized


@router.get("/all")
def debug_all():
    result = vector_service.get_all()
    return _serialize_result(result)


@router.get("/{doc_id}")
def debug_by_id(doc_id: str):
    result = vector_service.get_by_id(doc_id)
    return _serialize_result(result)