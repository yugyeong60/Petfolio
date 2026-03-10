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
    binary_result = vector_service.get_all_binary()
    tag_result = vector_service.get_all_tag()

    return {
        "binary": _serialize_result(binary_result),
        "tag": _serialize_result(tag_result),
    }


@router.get("/binary/all")
def debug_all_binary():
    result = vector_service.get_all_binary()
    return _serialize_result(result)


@router.get("/tag/all")
def debug_all_tag():
    result = vector_service.get_all_tag()
    return _serialize_result(result)


@router.get("/{doc_id}")
def debug_by_id(doc_id: str):
    binary_result = vector_service.get_binary_by_id(doc_id)
    tag_result = vector_service.get_tag_by_id(doc_id)

    return {
        "binary": _serialize_result(binary_result),
        "tag": _serialize_result(tag_result),
    }


@router.get("/binary/{doc_id}")
def debug_binary_by_id(doc_id: str):
    result = vector_service.get_binary_by_id(doc_id)
    return _serialize_result(result)


@router.get("/tag/{doc_id}")
def debug_tag_by_id(doc_id: str):
    result = vector_service.get_tag_by_id(doc_id)
    return _serialize_result(result)