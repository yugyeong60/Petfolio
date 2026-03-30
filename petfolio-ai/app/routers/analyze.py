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
from concurrent.futures import ThreadPoolExecutor
import time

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


def _get_binary_history_text(contexts: list[dict]) -> str:
    return "\n".join([
        f"- merchant_name={c.get('merchant_name')} amount={c.get('amount')} date={c.get('transaction_date')} label={c.get('label')} is_pet={c.get('is_pet')}"
        for c in contexts
    ])

def _get_tag_history_text(contexts: list[dict]) -> str:
    return "\n".join([
        f"- source={c.get('source')} merchant_name={c.get('merchant_name')} amount={c.get('amount')} date={c.get('transaction_date')} primary_tag={c.get('primary_tag')} all_tags={c.get('all_tags')} tag_amounts={c.get('tag_amounts')}"
        for c in contexts
    ])

def _gather_binary_contexts(user_uuid: str, query_embedding: list[float]) -> list[dict]:
    binary_contexts: list[dict] = []
    seen = set()
    binary_same_user_result = vector_service.query_binary_same_user(
        user_uuid=user_uuid, query_embedding=query_embedding, n_results=10
    )
    _append_unique_contexts(binary_contexts, _extract_metadatas(binary_same_user_result), "binary_same_user", seen)
    
    if not binary_contexts:
        binary_global_result = vector_service.query_binary_global(query_embedding=query_embedding, n_results=10)
        _append_unique_contexts(binary_contexts, _extract_metadatas(binary_global_result), "binary_global", seen)
    return binary_contexts

def _gather_tag_contexts(user_uuid: str, merchant_name: str, query_embedding: list[float]) -> list[dict]:
    normalized_merchant = _normalize_merchant_name(merchant_name)
    contexts: list[dict] = []
    seen = set()

    same_merchant_result = vector_service.query_tag_same_user_same_merchant(
        user_uuid=user_uuid, merchant_name=merchant_name, query_embedding=query_embedding, n_results=5
    )
    _append_unique_contexts(contexts, _extract_metadatas(same_merchant_result), "same_user_same_merchant", seen)

    same_user_result = vector_service.query_tag_same_user(
        user_uuid=user_uuid, query_embedding=query_embedding, n_results=10
    )
    candidates = _extract_metadatas(same_user_result)
    similar_merchant_contexts = []
    for c in candidates:
        m = c.get("merchant_name", "")
        nc = _normalize_merchant_name(m)
        if nc != normalized_merchant and (normalized_merchant in nc or nc in normalized_merchant):
            similar_merchant_contexts.append(c)
    _append_unique_contexts(contexts, similar_merchant_contexts, "same_user_similar_merchant", seen)

    same_user_context_result = vector_service.query_tag_same_user(
        user_uuid=user_uuid, query_embedding=query_embedding, n_results=10
    )
    _append_unique_contexts(contexts, _extract_metadatas(same_user_context_result), "same_user_similar_context", seen)

    if not contexts:
        global_result = vector_service.query_tag_global(query_embedding=query_embedding, n_results=10)
        _append_unique_contexts(contexts, _extract_metadatas(global_result), "global_pattern", seen)
    return contexts

def process_analyze_request(request: AnalyzeRequest, use_local_model: bool = False) -> AnalyzeResponse:
    query_text = f"{request.merchant_name} {request.amount}"
    query_embedding = embedding_service.create_embedding(query_text)

    binary_contexts = _gather_binary_contexts(request.user_uuid, query_embedding)
    active_service = local_tagging_service if use_local_model else tagging_service
    
    binary_result = active_service.classify_pet_or_not(
        merchant_name=request.merchant_name,
        amount=request.amount,
        transaction_date=request.transaction_date,
        retrieved_contexts=binary_contexts,
    )
    is_pet = binary_result.get("is_pet", False)
    if not is_pet:
        return AnalyzeResponse(
            transaction_id=request.transaction_id, is_pet=False, primary_tag=None
        )

    tag_contexts = _gather_tag_contexts(request.user_uuid, request.merchant_name, query_embedding)
    tag_result = active_service.recommend_tags(
        merchant_name=request.merchant_name,
        amount=request.amount,
        transaction_date=request.transaction_date,
        retrieved_contexts=tag_contexts,
    )
    primary_tag_name = tag_result.get("primary_tag", "OTHERS")
    return AnalyzeResponse(
        transaction_id=request.transaction_id, is_pet=True, primary_tag=_to_tag_type(primary_tag_name)
    )

@router.post("", response_model=AnalyzeResponse)
def analyze(request: AnalyzeRequest, use_local_model: bool = False):
    return process_analyze_request(request, use_local_model)

@router.post("/batch", response_model=list[AnalyzeResponse])
def analyze_batch(payload: AnalyzeBatchRequest, use_local_model: bool = False):
    start_time = time.time()
    if not payload.transactions:
        return []

    # 1. 1차 분류 (PET or NON_PET)
    binary_payloads = []
    tx_meta = {}
    for tx in payload.transactions:
        query_text = f"{tx.merchant_name} {tx.amount}"
        query_embedding = embedding_service.create_embedding(query_text)
        b_ctx = _gather_binary_contexts(payload.user_uuid, query_embedding)
        
        tx_meta[tx.transaction_id] = {
            "query_embedding": query_embedding,
            "tx": tx
        }
        
        binary_payloads.append({
            "transaction_id": tx.transaction_id,
            "merchant_name": tx.merchant_name,
            "amount": tx.amount,
            "transaction_date": tx.transaction_date,
            "retrieved_history": _get_binary_history_text(b_ctx)
        })

    active_service = local_tagging_service if use_local_model else tagging_service
    classification_results = active_service.classify_pet_or_not_batch(binary_payloads)
    
    pet_tx_ids = []
    final_responses = {}

    for tx in payload.transactions:
        res = classification_results.get(tx.transaction_id, {})
        is_pet = res.get("is_pet", False)
        if not is_pet:
            final_responses[tx.transaction_id] = AnalyzeResponse(
                transaction_id=tx.transaction_id, is_pet=False, primary_tag=None
            )
        else:
            pet_tx_ids.append(tx.transaction_id)

    # 2. 2차 추천 (Tagging)
    if pet_tx_ids:
        tag_payloads = []
        for tx_id in pet_tx_ids:
            meta = tx_meta[tx_id]
            tx = meta["tx"]
            t_ctx = _gather_tag_contexts(payload.user_uuid, tx.merchant_name, meta["query_embedding"])
            tag_payloads.append({
                "transaction_id": tx_id,
                "merchant_name": tx.merchant_name,
                "amount": tx.amount,
                "transaction_date": tx.transaction_date,
                "retrieved_history": _get_tag_history_text(t_ctx)
            })
            
        tag_results = active_service.recommend_tags_batch(tag_payloads)
        
        for tx_id in pet_tx_ids:
            res = tag_results.get(tx_id, {})
            ptag_name = res.get("primary_tag", "OTHERS")
            try:
                ptag = _to_tag_type(ptag_name)
            except ValueError:
                ptag = TagType.OTHERS
                
            final_responses[tx_id] = AnalyzeResponse(
                transaction_id=tx_id, is_pet=True, primary_tag=ptag
            )

    results = [final_responses[tx.transaction_id] for tx in payload.transactions]
    end_time = time.time()
    print(f"👉 [Batch API] 총 처리 시간: {end_time - start_time:.3f} 초 (건수: {len(payload.transactions)}건)")
    return results

@router.post("/batch/threaded", response_model=list[AnalyzeResponse])
def analyze_batch_threaded(payload: AnalyzeBatchRequest, use_local_model: bool = False):
    start_time = time.time()
    requests = [
        AnalyzeRequest(
            transaction_id=tx.transaction_id,
            user_uuid=payload.user_uuid,
            merchant_name=tx.merchant_name,
            amount=tx.amount,
            transaction_date=tx.transaction_date,
        )
        for tx in payload.transactions
    ]
    def run_process(req):
        return process_analyze_request(req, use_local_model)

    with ThreadPoolExecutor(max_workers=5) as executor:
        results = list(executor.map(run_process, requests))
    end_time = time.time()
    print(f"👉 [Threaded API] 총 처리 시간: {end_time - start_time:.3f} 초 (건수: {len(payload.transactions)}건)")
    return results

@router.post("/batch/sequential", response_model=list[AnalyzeResponse])
def analyze_batch_sequential(payload: AnalyzeBatchRequest, use_local_model: bool = False):
    start_time = time.time()
    results = []
    for tx in payload.transactions:
        req = AnalyzeRequest(
            transaction_id=tx.transaction_id,
            user_uuid=payload.user_uuid,
            merchant_name=tx.merchant_name,
            amount=tx.amount,
            transaction_date=tx.transaction_date,
        )
        results.append(process_analyze_request(req, use_local_model))
    end_time = time.time()
    print(f"👉 [Sequential API] 총 처리 시간: {end_time - start_time:.3f} 초 (건수: {len(payload.transactions)}건)")
    return results