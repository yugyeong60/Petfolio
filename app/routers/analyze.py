from fastapi import APIRouter

from app.schemas import AnalyzeRequest, AnalyzeResponse, TagType
from app.services.embedding_service import embedding_service
from app.services.tagging_service import tagging_service
from app.services.vector_service import vector_service

router = APIRouter()


def _normalize_merchant_name(name: str) -> str:
    return "".join(name.lower().split())


def _extract_metadatas(result: dict) -> list[dict]:
    metadatas = result.get("metadatas", [[]])
    if not metadatas or not metadatas[0]:
        return []
    return metadatas[0]


def _append_unique_contexts(
    target: list[dict],
    new_contexts: list[dict],
    source: str,
    seen_transaction_ids: set[str],
) -> None:
    for ctx in new_contexts:
        tx_id = ctx.get("transaction_id")
        if not tx_id or tx_id in seen_transaction_ids:
            continue

        copied = dict(ctx)
        copied["source"] = source
        target.append(copied)
        seen_transaction_ids.add(tx_id)


@router.post("", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest):
    normalized_merchant = _normalize_merchant_name(request.merchant_name)

    # 검색용 문맥
    exact_query_text = f"{request.merchant_name} {request.amount}"
    context_query_text = f"{request.merchant_name} {request.amount}"

    # 1) 같은 사용자 + 같은 상호명
    exact_embedding = embedding_service.create_embedding(exact_query_text)
    same_merchant_result = vector_service.query_same_user_same_merchant(
        user_uuid=request.user_uuid,
        merchant_name=request.merchant_name,
        query_embedding=exact_embedding,
        n_results=5,
    )

    retrieved_contexts: list[dict] = []
    seen_transaction_ids: set[str] = set()

    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=_extract_metadatas(same_merchant_result),
        source="same_user_same_merchant",
        seen_transaction_ids=seen_transaction_ids,
    )

    # 2) 같은 사용자 + 유사 상호명
    # 현재 별도 merchant alias 검색이 없으므로,
    # 같은 사용자 전체 검색 결과 중 merchant_name이 유사한 것만 후처리로 추림
    same_user_result_for_merchant = vector_service.query_same_user(
        user_uuid=request.user_uuid,
        query_embedding=exact_embedding,
        n_results=10,
    )

    same_user_candidates = _extract_metadatas(same_user_result_for_merchant)
    similar_merchant_contexts = []

    for context in same_user_candidates:
        merchant = context.get("merchant_name", "")
        normalized_candidate = _normalize_merchant_name(merchant)

        if normalized_candidate != normalized_merchant and (
            normalized_merchant in normalized_candidate
            or normalized_candidate in normalized_merchant
        ):
            similar_merchant_contexts.append(context)

    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=similar_merchant_contexts,
        source="same_user_similar_merchant",
        seen_transaction_ids=seen_transaction_ids,
    )

    # 3) 같은 사용자 + 유사 소비 문맥
    # 같은 사용자 전체에서 query embedding 기준으로 유사도 검색
    same_user_context_result = vector_service.query_same_user(
        user_uuid=request.user_uuid,
        query_embedding=exact_embedding,
        n_results=10,
    )

    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=_extract_metadatas(same_user_context_result),
        source="same_user_similar_context",
        seen_transaction_ids=seen_transaction_ids,
    )

    # 4) 전체 사용자 공통 패턴
    global_result = vector_service.query_global(
        query_embedding=exact_embedding,
        n_results=10,
    )

    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=_extract_metadatas(global_result),
        source="global_pattern",
        seen_transaction_ids=seen_transaction_ids,
    )

    gpt_result = tagging_service.analyze_transaction(
        merchant_name=request.merchant_name,
        amount=request.amount,
        retrieved_contexts=retrieved_contexts,
    )

    is_pet = gpt_result.get("is_pet", False)

    if not is_pet:
        return AnalyzeResponse(
            transaction_id=request.transaction_id,
            is_pet=False,
            primary_tag=None,
            candidate_tags=[],
        )

    return AnalyzeResponse(
        transaction_id=request.transaction_id,
        is_pet=True,
        primary_tag=TagType(gpt_result["primary_tag"]),
        candidate_tags=[
            TagType(tag) for tag in gpt_result.get("candidate_tags", [])
        ],
    )