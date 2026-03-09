import httpx

from app.core.config import settings


class EmbeddingService:
    def __init__(self) -> None:
        self.url = settings.gms_embedding_url
        self.api_key = settings.gms_api_key
        self.model = settings.embedding_model

    def create_embedding(self, text: str) -> list[float]:
        if not text or not text.strip():
            raise ValueError("Text for embedding is empty")

        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }

        payload = {
            "model": self.model,
            "input": text,
        }

        # 임베딩 api 호출 [POST]
        response = httpx.post(self.url, headers=headers, json=payload, timeout=30.0)
        response.raise_for_status()

        # API 응답 > JSON
        data = response.json()

        try:
            return data["data"][0]["embedding"]
        except (KeyError, IndexError, TypeError):
            raise ValueError(f"Invalid embedding response format: {data}")
        

embedding_service = EmbeddingService()