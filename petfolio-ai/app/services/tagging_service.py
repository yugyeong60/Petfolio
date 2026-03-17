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
    parts: list[str] = [request.merchant_name, str(request.amount)]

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
        retrieved_contexts: list[dict],
    ) -> dict:
        context_text = "\n".join(
            [
                f"- merchant_name={context.get('merchant_name')} "
                f"amount={context.get('amount')} "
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
            3. Return JSON only.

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
        retrieved_contexts: list[dict],
    ) -> dict:
        context_text = "\n".join(
            [
                f"- source={context.get('source')} "
                f"merchant_name={context.get('merchant_name')} "
                f"amount={context.get('amount')} "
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
            3. Also recommend candidate tags.
            4. Use only these tags:
            FOOD, TREATS, MEDICAL, GROOMING, TOYS, SUPPLIES, PET_SITTER, OTHERS

            Priority order for retrieved history:
            1. same_user_same_merchant
            2. same_user_similar_merchant
            3. same_user_similar_context
            4. global_pattern

            Return JSON only in this format:
            {
              "primary_tag": "MEDICAL",
              "candidate_tags": ["TOYS", "SUPPLIES"]
            }
        """

        user_prompt = f"""
            Transaction:
            - merchant_name: {merchant_name}
            - amount: {amount}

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


tagging_service = TaggingService()