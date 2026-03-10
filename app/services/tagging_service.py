import json
import httpx

from app.core.config import settings
from app.schemas import FeedbackRequest

# 결과를 바탕으로 태그 추천

# 임베딩용 문서 생성
def build_feedback_document(request: FeedbackRequest) -> str:
    parts: list[str] = [request.merchant_name]

    for item in request.final_tags:
        parts.append(item.tag.value)
        parts.append(str(item.amount))

    return " ".join(parts)

# 메타데이터 생성
def build_feedback_metadata(request: FeedbackRequest) -> dict:
    primary_tag = request.final_tags[0].tag.value if request.final_tags else "OTHERS"
    all_tags = ",".join(item.tag.value for item in request.final_tags)
    tag_amounts = ",".join(f"{item.tag.value}:{item.amount}" for item in request.final_tags)

    return {
        "transaction_id": request.transaction_id,
        "user_uuid": request.user_uuid,
        "merchant_name": request.merchant_name,
        "primary_tag": primary_tag,
        "all_tags": all_tags,
        "tag_amounts": tag_amounts,
        "tag_count": len(request.final_tags),
    }


class TaggingService:
    def __init__(self) -> None:
        self.url = settings.gms_chat_url
        self.api_key = settings.gms_api_key
        self.model = settings.chat_model

    def analyze_transaction(
        self,
        merchant_name: str,
        amount: int,
        retrieved_contexts: list[dict],
    ) -> dict:
        if not self.api_key:
            raise ValueError("GMS_API_KEY가 설정되지 않았습니다. .env 파일을 확인하세요.")

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }

        context_text = "\n".join(
            [
                f"- source={context.get('source')} "
                f"merchant_name={context.get('merchant_name')} "
                f"primary_tag={context.get('primary_tag')} "
                f"all_tags={context.get('all_tags')} "
                f"tag_amounts={context.get('tag_amounts')}"
                for context in retrieved_contexts
            ]
        )

        system_prompt = """
            You are a pet household accounting assistant.

            Your tasks:
            1. Classify whether the transaction is PET or NON_PET.
            2. If PET, recommend exactly one primary tag.
            3. Also recommend candidate tags.
            4. Use only these tags:
            MEDICAL, FOOD, TREATS, TOYS, GROOMING, HYGIENE, SUPPLIES, OTHERS

            Priority order for retrieved history:
            1. same_user_same_merchant
            2. same_user_similar_merchant
            3. same_user_similar_context
            4. global_pattern

            If is_pet is false, return:
            {
            "is_pet": false,
            "primary_tag": null,
            "candidate_tags": []
            }

            Return JSON only in this format:
            {
            "is_pet": true,
            "primary_tag": "MEDICAL",
            "candidate_tags": ["TOYS", "SUPPLIES"]
            }
        """

        user_prompt = f"""
            Transaction:
            - merchant_name: {merchant_name}
            - amount: {amount}

            Retrieved history:
            {context_text if context_text else "No similar history"}

            Rules:
            - Trust same_user_same_merchant the most.
            - Then use same_user_similar_merchant.
            - Then use same_user_similar_context.
            - Use global_pattern only as supporting evidence.
            - Return only valid tags from the allowed tag list.
        """

        payload = {
            "model": self.model,
            "messages": [
                {"role": "developer", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            "response_format": {"type": "json_object"},
        }

        response = httpx.post(self.url, headers=headers, json=payload, timeout=30.0)
        response.raise_for_status()

        data = response.json()
        content = data["choices"][0]["message"]["content"]
        return json.loads(content)


tagging_service = TaggingService()