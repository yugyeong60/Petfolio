from typing import Any

import chromadb
from chromadb.api.models.Collection import Collection

from app.core.config import settings


class VectorService:
    def __init__(self) -> None:
        self.client = self._create_client()
        self.collection = self._get_or_create_collection()

    def _create_client(self):
        if settings.chroma_mode == "server":
            return chromadb.HttpClient(
                host=settings.chroma_host,
                port=settings.chroma_port,
            )
        return chromadb.PersistentClient(path=settings.chroma_path)

    def _get_or_create_collection(self) -> Collection:
        return self.client.get_or_create_collection(
            name=settings.chroma_collection,
            metadata={"description": "PetCare user feedback vectors"},
        )

    def upsert_feedback(
        self,
        doc_id: str,
        document: str,
        metadata: dict[str, Any],
        embedding: list[float] | None = None,
    ) -> None:
        payload: dict[str, Any] = {
            "ids": [doc_id],
            "documents": [document],
            "metadatas": [metadata],
        }

        if embedding is not None:
            payload["embeddings"] = [embedding]

        self.collection.upsert(**payload)

    def query_similar(
        self,
        query_text: str | None = None,
        query_embedding: list[float] | None = None,
        n_results: int = 5,
        where: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "n_results": n_results,
        }

        if where is not None:
            payload["where"] = where

        if query_embedding is not None:
            payload["query_embeddings"] = [query_embedding]
        elif query_text is not None:
            payload["query_texts"] = [query_text]
        else:
            raise ValueError("query_text 또는 query_embedding 중 하나는 반드시 필요합니다.")

        return self.collection.query(**payload)

    def query_by_user(
        self,
        user_uuid: str,
        query_text: str | None = None,
        query_embedding: list[float] | None = None,
        n_results: int = 5,
    ) -> dict[str, Any]:
        return self.query_similar(
            query_text=query_text,
            query_embedding=query_embedding,
            n_results=n_results,
            where={"user_uuid": user_uuid},
        )

    def query_by_user_and_merchant(
        self,
        user_uuid: str,
        merchant_name: str,
        query_text: str | None = None,
        query_embedding: list[float] | None = None,
        n_results: int = 5,
    ) -> dict[str, Any]:
        return self.query_similar(
            query_text=query_text,
            query_embedding=query_embedding,
            n_results=n_results,
            where={
                "$and": [
                    {"user_uuid": user_uuid},
                    {"merchant_name": merchant_name},
                ]
            },
        )

    def get_all(self) -> dict[str, Any]:
        return self.collection.get(include=["documents", "metadatas", "embeddings"])

    def get_by_id(self, doc_id: str) -> dict[str, Any]:
        return self.collection.get(
            ids=[doc_id],
            include=["documents", "metadatas", "embeddings"],
        )


vector_service = VectorService()