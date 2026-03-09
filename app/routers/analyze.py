from fastapi import APIRouter

from app.schemas import AnalyzeRequest, AnalyzeResponse, TagType
from app.services.embedding_service import embedding_service
from app.services.tagging_service import tagging_service
from app.services.vector_service import vector_service

router = APIRouter()


@router.post("", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest):
    query_text = f"{request.merchant_name} {request.amount}"
    query_embedding = embedding_service.create_embedding(query_text)

    # 1차: 같은 사용자 + 같은 상호명 안에서 유사도 검색
    same_merchant_result = vector_service.query_by_user_and_merchant(
        user_uuid=request.user_uuid,
        merchant_name=request.merchant_name,
        query_embedding=query_embedding,
        n_results=5,
    )

    same_merchant_metadatas = same_merchant_result.get("metadatas", [[]])
    same_merchant_contexts = same_merchant_metadatas[0] if same_merchant_metadatas else []

    retrieved_contexts = list(same_merchant_contexts)

    # 2차: 같은 상호명 기록이 부족하면 같은 사용자 전체에서 추가 검색
    if len(retrieved_contexts) < 3:
        fallback_result = vector_service.query_by_user(
            user_uuid=request.user_uuid,
            query_embedding=query_embedding,
            n_results=5,
        )

        fallback_metadatas = fallback_result.get("metadatas", [[]])
        fallback_contexts = fallback_metadatas[0] if fallback_metadatas else []

        # 중복 제거: transaction_id 기준
        seen_transaction_ids = {
            ctx.get("transaction_id") for ctx in retrieved_contexts
        }

        for ctx in fallback_contexts:
            tx_id = ctx.get("transaction_id")
            if tx_id not in seen_transaction_ids:
                retrieved_contexts.append(ctx)
                seen_transaction_ids.add(tx_id)

    gpt_result = tagging_service.analyze_transaction(
        merchant_name=request.merchant_name,
        amount=request.amount,
        retrieved_contexts=retrieved_contexts,
    )

    if not gpt_result.get("is_pet", False):
        return AnalyzeResponse(
            transaction_id=request.transaction_id,
            primary_tag=TagType.OTHERS,
            candidate_tags=[],
        )

    return AnalyzeResponse(
        transaction_id=request.transaction_id,
        primary_tag=TagType(gpt_result["primary_tag"]),
        candidate_tags=[TagType(tag) for tag in gpt_result.get("candidate_tags", [])],
    )