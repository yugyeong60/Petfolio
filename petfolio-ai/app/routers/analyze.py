from fastapi import APIRouter

from app.schemas import (
    AnalyzeRequest,
    AnalyzeBatchRequest,
    AnalyzeResponse,
    TAG_NAME_TO_CODE,
    TagType,
)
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


def _normalize_tag_name(tag_name: str) -> str:
    return tag_name.strip().upper()


def _to_tag_type(tag_name: str) -> TagType:
    normalized = _normalize_tag_name(tag_name)
    code = TAG_NAME_TO_CODE.get(normalized)

    if code is None:
        raise ValueError(f"Invalid tag name from LLM response: {tag_name}")

    return TagType(code)


from concurrent.futures import ThreadPoolExecutor

def process_analyze_request(request: AnalyzeRequest) -> AnalyzeResponse:
    normalized_merchant = _normalize_merchant_name(request.merchant_name)
    query_text = f"{request.merchant_name} {request.amount}"
    query_embedding = embedding_service.create_embedding(query_text)

    # 1차 검색: Pet / Non-Pet 분류용
    binary_contexts: list[dict] = []
    binary_seen_transaction_ids: set[str] = set()

    binary_same_user_result = vector_service.query_binary_same_user(
        user_uuid=request.user_uuid,
        query_embedding=query_embedding,
        n_results=10,
    )
    _append_unique_contexts(
        target=binary_contexts,
        new_contexts=_extract_metadatas(binary_same_user_result),
        source="binary_same_user",
        seen_transaction_ids=binary_seen_transaction_ids,
    )

    binary_global_result = vector_service.query_binary_global(
        query_embedding=query_embedding,
        n_results=10,
    )
    _append_unique_contexts(
        target=binary_contexts,
        new_contexts=_extract_metadatas(binary_global_result),
        source="binary_global",
        seen_transaction_ids=binary_seen_transaction_ids,
    )

    binary_result = tagging_service.classify_pet_or_not(
        merchant_name=request.merchant_name,
        amount=request.amount,
        retrieved_contexts=binary_contexts,
    )

    is_pet = binary_result.get("is_pet", False)

    if not is_pet:
        return AnalyzeResponse(
            transaction_id=request.transaction_id,
            is_pet=False,
            primary_tag=None,
        )
    # 2차 검색: 태그 추천용
    retrieved_contexts: list[dict] = []
    seen_transaction_ids: set[str] = set()

    # 1) 같은 사용자 + 같은 상호명
    same_merchant_result = vector_service.query_tag_same_user_same_merchant(
        user_uuid=request.user_uuid,
        merchant_name=request.merchant_name,
        query_embedding=query_embedding,
        n_results=5,
    )
    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=_extract_metadatas(same_merchant_result),
        source="same_user_same_merchant",
        seen_transaction_ids=seen_transaction_ids,
    )

    # 2) 같은 사용자 + 유사 상호명
    same_user_result_for_merchant = vector_service.query_tag_same_user(
        user_uuid=request.user_uuid,
        query_embedding=query_embedding,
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
    same_user_context_result = vector_service.query_tag_same_user(
        user_uuid=request.user_uuid,
        query_embedding=query_embedding,
        n_results=10,
    )
    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=_extract_metadatas(same_user_context_result),
        source="same_user_similar_context",
        seen_transaction_ids=seen_transaction_ids,
    )

    # 4) 전체 사용자 공통 패턴
    global_result = vector_service.query_tag_global(
        query_embedding=query_embedding,
        n_results=10,
    )
    _append_unique_contexts(
        target=retrieved_contexts,
        new_contexts=_extract_metadatas(global_result),
        source="global_pattern",
        seen_transaction_ids=seen_transaction_ids,
    )

    tag_result = tagging_service.recommend_tags(
        merchant_name=request.merchant_name,
        amount=request.amount,
        retrieved_contexts=retrieved_contexts,
    )

    primary_tag_name = tag_result.get("primary_tag", "OTHERS")

    return AnalyzeResponse(
        transaction_id=request.transaction_id,
        is_pet=True,
        primary_tag=_to_tag_type(primary_tag_name),
    )


@router.post("", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest):
    return process_analyze_request(request)


@router.post("/batch", response_model=list[AnalyzeResponse])
def analyze_batch(payload: AnalyzeBatchRequest):
    requests = [
        AnalyzeRequest(
            transaction_id=tx.transaction_id,
            user_uuid=payload.user_uuid,
            merchant_name=tx.merchant_name,
            amount=tx.amount,
        )
        for tx in payload.transactions
    ]
    with ThreadPoolExecutor(max_workers=5) as executor:
        results = list(executor.map(process_analyze_request, requests))
    return results