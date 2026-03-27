import json

import httpx

from app.core.config import settings
from app.schemas import FeedbackRequest


def _get_case_type(predicted_is_pet: bool, actual_is_pet: bool) -> str:
    if predicted_is_pet and actual_is_pet:
        return "T_T"
    if predicted_is_pet and not actual_is_pet:
        return "T_F"
    if not predicted_is_pet and actual_is_pet:
        return "F_T"
    return "F_F"


# 1차 분류용 feedback 문서/메타데이터
def build_binary_feedback_document(request: FeedbackRequest) -> str:
    parts: list[str] = [
        request.merchant_name,
        str(request.amount),
        request.transaction_date,
        "PET" if request.actual_is_pet else "NON_PET",
    ]

    if request.actual_is_pet:
        for item in request.final_tags:
            parts.append(str(item.tag.value))
            parts.append(str(item.amount))

    return " ".join(parts)


def build_binary_feedback_metadata(request: FeedbackRequest) -> dict:
    return {
        "transaction_id": request.transaction_id,
        "user_uuid": request.user_uuid,
        "merchant_name": request.merchant_name,
        "amount": request.amount,
        "transaction_date": request.transaction_date,
        "predicted_is_pet": request.predicted_is_pet,
        "actual_is_pet": request.actual_is_pet,
        "is_pet": request.actual_is_pet,
        "label": "PET" if request.actual_is_pet else "NON_PET",
        "case_type": _get_case_type(
            predicted_is_pet=request.predicted_is_pet,
            actual_is_pet=request.actual_is_pet,
        ),
    }


# 2차 태깅용 feedback 문서/메타데이터
def build_tag_feedback_document(request: FeedbackRequest) -> str:
    parts: list[str] = [request.merchant_name, str(request.amount), request.transaction_date]

    for item in request.final_tags:
        parts.append(str(item.tag.value))
        parts.append(str(item.amount))

    return " ".join(parts)


def build_tag_feedback_metadata(request: FeedbackRequest) -> dict:
    primary_tag = request.final_tags[0].tag.value if request.final_tags else 8
    all_tags = ",".join(str(item.tag.value) for item in request.final_tags)
    tag_amounts = ",".join(
        f"{item.tag.value}:{item.amount}" for item in request.final_tags
    )

    return {
        "transaction_id": request.transaction_id,
        "user_uuid": request.user_uuid,
        "merchant_name": request.merchant_name,
        "amount": request.amount,
        "transaction_date": request.transaction_date,
        "predicted_is_pet": request.predicted_is_pet,
        "actual_is_pet": request.actual_is_pet,
        "case_type": _get_case_type(
            predicted_is_pet=request.predicted_is_pet,
            actual_is_pet=request.actual_is_pet,
        ),
        "primary_tag": primary_tag,
        "all_tags": all_tags,
        "tag_amounts": tag_amounts,
        "tag_count": len(request.final_tags),
        "is_pet": True,
    }


class TaggingService:
    def __init__(self) -> None:
        self.url = settings.gms_chat_url
        self.api_key = settings.gms_api_key
        self.model = settings.chat_model

    def _build_headers(self) -> dict:
        if not self.api_key:
            raise ValueError("GMS_API_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.")

        return {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }

    def _post_json(self, system_prompt: str, user_prompt: str) -> dict:
        headers = self._build_headers()

        payload = {
            "model": self.model,
            "messages": [
                {"role": "developer", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_object"},
        }

        response = httpx.post(
            self.url,
            headers=headers,
            json=payload,
            timeout=30.0,
        )
        response.raise_for_status()

        data = response.json()
        content = data["choices"][0]["message"]["content"]
        return json.loads(content)

    def classify_pet_or_not(
        self,
        merchant_name: str,
        amount: int,
        transaction_date: str,
        retrieved_contexts: list[dict],
    ) -> dict:
        context_text = "\n".join(
            [
                f"- merchant_name={context.get('merchant_name')} "
                f"amount={context.get('amount')} "
                f"date={context.get('transaction_date')} "
                f"label={context.get('label')} "
                f"is_pet={context.get('is_pet')}"
                for context in retrieved_contexts
            ]
        )

        system_prompt = """
            You are a pet household accounting assistant.

            Your task:
            1. Classify whether the transaction is PET or NON_PET.
            2. Use retrieved binary history as supporting evidence.
            3. IMPORTANT CONSERVATIVE RULE: Default to NON_PET (`is_pet: false`).
            - For unambiguous pet-related merchants (e.g., '동물병원', '펫샵'), classify as PET (`true`).
            - For general merchants (e.g., '이마트', '다이소', '쿠팡'), some expenses are PET and others are NON_PET. ONLY classify as PET if the current transaction's AMOUNT and PERIODICITY strongly align with past `label=PET` or `is_pet=True` history. If the amount is significantly different from the past PET history, classify as NON_PET.
            5. Return JSON only.

            Return format:
            {
              "is_pet": true
            }

            or

            {
              "is_pet": false
            }
        """

        user_prompt = f"""
            Transaction:
            - merchant_name: {merchant_name}
            - amount: {amount}
            - date: {transaction_date}

            Retrieved binary history:
            {context_text if context_text else "No similar history"}

            Rules:
            - Decide whether this transaction is related to pet spending.
            - Use retrieved history as supporting evidence.
            - Return JSON only.
        """

        return self._post_json(system_prompt=system_prompt, user_prompt=user_prompt)

    def recommend_tags(
        self,
        merchant_name: str,
        amount: int,
        transaction_date: str,
        retrieved_contexts: list[dict],
    ) -> dict:
        context_text = "\n".join(
            [
                f"- source={context.get('source')} "
                f"merchant_name={context.get('merchant_name')} "
                f"amount={context.get('amount')} "
                f"date={context.get('transaction_date')} "
                f"primary_tag={context.get('primary_tag')} "
                f"all_tags={context.get('all_tags')} "
                f"tag_amounts={context.get('tag_amounts')}"
                for context in retrieved_contexts
            ]
        )

        system_prompt = """
            You are a pet household accounting assistant.

            Your tasks:
            1. The transaction is already determined to be PET.
            2. Recommend exactly one primary tag.
            3. Use only these tags:
            FOOD, TREATS, MEDICAL, GROOMING, TOYS, SUPPLIES, PET_SITTER, OTHERS

            Priority order for retrieved history:
            1. same_user_same_merchant
            2. same_user_similar_merchant
            3. same_user_similar_context
            4. global_pattern

            Crucial insight: You are only provided with past transactions that have similar amounts and merchants.
            ONLY treat past transactions as a "Periodic Regular Purchase" (like FOOD, SUPPLIES, MEDICAL subscriptions) IF:
            1. The time gap between the current transaction date and past dates shows a consistent frequency (e.g., about 30 days).
            2. The transaction amount is highly similar or identical to those past transactions.
            If both conditions are met, strongly reflect this periodicity in your recommendation.

            Return JSON only in this format:
            {
              "primary_tag": "MEDICAL"
            }
        """

        user_prompt = f"""
            Transaction:
            - merchant_name: {merchant_name}
            - amount: {amount}
            - date: {transaction_date}

            Retrieved tag history:
            {context_text if context_text else "No similar history"}

            Rules:
            - Trust same_user_same_merchant the most.
            - Then use same_user_similar_merchant.
            - Then use same_user_similar_context.
            - Use global_pattern only as supporting evidence.
            - Return only valid tags from the allowed tag list.
            - The transaction is already classified as PET.
        """

        return self._post_json(system_prompt=system_prompt, user_prompt=user_prompt)

    def classify_pet_or_not_batch(
        self,
        transactions: list[dict],
    ) -> dict:
        system_prompt = """
            You are a pet household accounting assistant.
            You will receive a list of transactions in JSON format. The object contains transaction details and retrieved similar history.
            
            Your tasks:
            1. Classify whether each transaction is PET or NON_PET.
            2. Use the provided retrieved binary history as supporting evidence for each transaction.
            3. IMPORTANT CONSERVATIVE RULE: Default to NON_PET (`is_pet: false`).
            - For unambiguous pet-related merchants (e.g., '동물병원', '펫샵'), classify as PET (`true`).
            - For general merchants (e.g., '이마트', '다이소', '쿠팡'), some expenses are PET and others are NON_PET. ONLY classify as PET if the current transaction's AMOUNT and PERIODICITY strongly align with past `label=PET` or `is_pet=True` history. If the amount is significantly different from the past PET history, classify as NON_PET.
            5. Return JSON only.
            
            Return format MUST be a dictionary mapped with `transaction_id` as keys:
            {
              "tx_id_1": { "is_pet": true },
              "tx_id_2": { "is_pet": false }
            }
        """

        user_prompt = f"""
            Transactions (JSON list):
            {json.dumps(transactions, ensure_ascii=False)}

            Rules:
            - Decide whether each transaction is related to pet spending.
            - Use retrieved history as supporting evidence.
            - Return JSON mapping only.
        """

        return self._post_json(system_prompt=system_prompt, user_prompt=user_prompt)

    def recommend_tags_batch(
        self,
        transactions: list[dict],
    ) -> dict:
        system_prompt = """
            You are a pet household accounting assistant.
            You will receive a list of transactions in JSON format. The object contains transaction details and retrieved history.

            Your tasks:
            1. All transactions are already determined to be PET.
            2. Recommend exactly one primary tag for each transaction.
            3. Use only these tags: FOOD, TREATS, MEDICAL, GROOMING, TOYS, SUPPLIES, PET_SITTER, OTHERS

            Priority order for retrieved history:
            1. same_user_same_merchant
            2. same_user_similar_merchant
            3. same_user_similar_context
            4. global_pattern

            Crucial insight: You are only provided with past transactions that have similar amounts and merchants.
            ONLY treat past transactions as a "Periodic Regular Purchase" (like FOOD, SUPPLIES, MEDICAL subscriptions) IF:
            1. The time gap between the current transaction date and past dates shows a consistent frequency (e.g., about 30 days).
            2. The transaction amount is highly similar or identical to those past transactions.
            If both conditions are met, strongly reflect this periodicity in your recommendation.

            Return format MUST be a dictionary mapped with `transaction_id` as keys:
            {
              "tx_id_1": { "primary_tag": "MEDICAL" },
              "tx_id_2": { "primary_tag": "FOOD" }
            }
        """

        user_prompt = f"""
            Transactions (JSON list):
            {json.dumps(transactions, ensure_ascii=False)}

            Rules:
            - Trust same_user_same_merchant the most.
            - Then use same_user_similar_merchant.
            - Then use same_user_similar_context.
            - Use global_pattern only as supporting evidence.
            - Return only valid tags from the allowed tag list.
            - Return JSON mapping only.
        """

        return self._post_json(system_prompt=system_prompt, user_prompt=user_prompt)


tagging_service = TaggingService()