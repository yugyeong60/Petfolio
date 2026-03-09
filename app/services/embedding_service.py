import httpx

from app.core.config import settings


class EmbeddingService:
    def __init__(self) -> None:
        self.url = settings.gms_embedding_url
        self.api_key = settings.gms_api_key
        self.model = settings.embedding_model

    def create_embedding(self, text: str) -> list[float]:
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }

        payload = {
            "model": self.model,
            "input": text,
        }

        response = httpx.post(self.url, headers=headers, json=payload, timeout=30.0)
        response.raise_for_status()

        data = response.json()
        return data["data"][0]["embedding"]


embedding_service = EmbeddingService()