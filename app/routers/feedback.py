from fastapi import APIRouter

from app.schemas import FeedbackRequest, FeedbackResponse
from app.services.embedding_service import embedding_service
from app.services.tagging_service import (
    build_feedback_document,
    build_feedback_metadata,
)
from app.services.vector_service import vector_service

router = APIRouter()


@router.post("", response_model=FeedbackResponse)
def feedback(request: FeedbackRequest):
    document = build_feedback_document(request)
    metadata = build_feedback_metadata(request)
    embedding = embedding_service.create_embedding(document)

    vector_service.upsert_feedback(
        doc_id=request.transaction_id,
        document=document,
        metadata=metadata,
        embedding=embedding,
    )

    return FeedbackResponse(
        transaction_id=request.transaction_id,
        saved=True,
        document=document,
        metadata=metadata,
    )