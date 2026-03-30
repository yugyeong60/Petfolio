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
    saved_document: dict = {}
    saved_metadata: dict = {}

    # 1차 분류용 저장: 이전엔 틀린 것(T-F, F-T)만 저장했다면, 이제는 모든 내역(T-T, F-F 포함)을 저장하여 연속적인 주기 기록을 남깁니다.
    binary_document = build_binary_feedback_document(request)
    binary_metadata = build_binary_feedback_metadata(request)
    binary_embedding = embedding_service.create_embedding(binary_document)

    vector_service.upsert_binary_feedback(
        doc_id=request.transaction_id,
        document=binary_document,
        metadata=binary_metadata,
        embedding=binary_embedding,
    )

    saved_document["binary"] = binary_document
    saved_metadata["binary"] = binary_metadata

    # 2차 태깅용 저장: F-T, T-T
    if request.actual_is_pet:
        tag_document = build_tag_feedback_document(request)
        tag_metadata = build_tag_feedback_metadata(request)
        tag_embedding = embedding_service.create_embedding(tag_document)

        vector_service.upsert_tag_feedback(
            doc_id=request.transaction_id,
            document=tag_document,
            metadata=tag_metadata,
            embedding=tag_embedding,
        )

        saved_document["tag"] = tag_document
        saved_metadata["tag"] = tag_metadata

    return FeedbackResponse(
        transaction_id=request.transaction_id,
        saved=bool(saved_document),
        document=saved_document,
        metadata=saved_metadata,
    )