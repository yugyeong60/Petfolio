from fastapi import APIRouter

from app.schemas import FeedbackRequest, FeedbackResponse
from app.services.embedding_service import embedding_service
from app.services.tagging_service import (
    build_binary_feedback_document,
    build_binary_feedback_metadata,
    build_tag_feedback_document,
    build_tag_feedback_metadata,
)
from app.services.vector_service import vector_service

router = APIRouter()


@router.post("", response_model=FeedbackResponse)
def feedback(request: FeedbackRequest):
    # 1차 분류용 저장 (항상 저장)
    binary_document = build_binary_feedback_document(request)
    binary_metadata = build_binary_feedback_metadata(request)
    binary_embedding = embedding_service.create_embedding(binary_document)

    vector_service.upsert_binary_feedback(
        doc_id=request.transaction_id,
        document=binary_document,
        metadata=binary_metadata,
        embedding=binary_embedding,
    )

    saved_metadata = {
        "binary": binary_metadata,
    }
    saved_document = {
        "binary": binary_document,
    }

    # 2차 태깅용 저장 (pet인 경우만 저장)
    if request.final_tags:
        tag_document = build_tag_feedback_document(request)
        tag_metadata = build_tag_feedback_metadata(request)
        tag_embedding = embedding_service.create_embedding(tag_document)

        vector_service.upsert_tag_feedback(
            doc_id=request.transaction_id,
            document=tag_document,
            metadata=tag_metadata,
            embedding=tag_embedding,
        )

        saved_metadata["tag"] = tag_metadata
        saved_document["tag"] = tag_document

    return FeedbackResponse(
        transaction_id=request.transaction_id,
        saved=True,
        document=saved_document,
        metadata=saved_metadata,
    )