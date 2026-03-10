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

        try:
            # 임베딩 API 호출 [POST]
            response = httpx.post(
                self.url,
                headers=headers,
                json=payload,
                timeout=30.0,
            )
            response.raise_for_status()
            data = response.json()

        except httpx.HTTPStatusError as e:
            raise ValueError(
                f"Embedding API returned error status: "
                f"{e.response.status_code}, body={e.response.text}"
            ) from e

        except httpx.RequestError as e:
            raise ValueError(f"Embedding API request failed: {e}") from e

        except ValueError as e:
            raise ValueError("Failed to parse embedding API response as JSON") from e

        try:
            return data["data"][0]["embedding"]
        except (KeyError, IndexError, TypeError) as e:
            raise ValueError(f"Invalid embedding response format: {data}") from e


embedding_service = EmbeddingService()