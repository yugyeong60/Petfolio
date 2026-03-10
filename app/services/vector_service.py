from typing import Any

import chromadb
from chromadb.api.models.Collection import Collection

from app.core.config import settings


class VectorService:
    def __init__(self) -> None:
        self.client = self._create_client()
        self.collection = self._get_or_create_collection()

    # 설정값에 따라 서버 모드 또는 로컬 저장 모드의 클라이언트를 생성
    def _create_client(self):
        if settings.chroma_mode == "server":
            return chromadb.HttpClient(
                host=settings.chroma_host,
                port=settings.chroma_port,
            )
        return chromadb.PersistentClient(path=settings.chroma_path)

    # 저장할 컬렉션 조회 > 없으면 새로 생성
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
        embedding: list[float],
    ) -> None:
        if not embedding:
            raise ValueError("feedback 저장에는 embedding이 반드시 필요합니다.")

        self.collection.upsert(
            ids=[doc_id],
            documents=[document],
            metadatas=[metadata],
            embeddings=[embedding],
        )

    # 조건에 맞게 검색
    def query_similar(
        self,
        query_embedding: list[float],
        n_results: int = 5,
        where: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        if not query_embedding:
            raise ValueError("유사도 검색에는 query_embedding이 반드시 필요합니다.")

        payload: dict[str, Any] = {
            "query_embeddings": [query_embedding],
            "n_results": n_results,
        }

        if where is not None:
            payload["where"] = where

        return self.collection.query(**payload)

    # 1. 동일 사용자 + 동일 가맹점
    def query_same_user_same_merchant(
        self,
        user_uuid: str,
        merchant_name: str,
        query_embedding: list[float],
        n_results: int = 5,
    ) -> dict[str, Any]:
        return self.query_similar(
            query_embedding=query_embedding,
            n_results=n_results,
            where={
                "$and": [
                    {"user_uuid": user_uuid},
                    {"merchant_name": merchant_name},
                ]
            },
        )

    # 2. 동일 사용자
    def query_same_user(
        self,
        user_uuid: str,
        query_embedding: list[float],
        n_results: int = 5,
    ) -> dict[str, Any]:
        return self.query_similar(
            query_embedding=query_embedding,
            n_results=n_results,
            where={"user_uuid": user_uuid},
        )

    # 3. 전체 문서
    def query_global(
        self,
        query_embedding: list[float],
        n_results: int = 5,
    ) -> dict[str, Any]:
        return self.query_similar(
            query_embedding=query_embedding,
            n_results=n_results,
        )

    # debug 조회
    def get_all(self) -> dict[str, Any]:
        return self.collection.get(include=["documents", "metadatas", "embeddings"])

    def get_by_id(self, doc_id: str) -> dict[str, Any]:
        return self.collection.get(
            ids=[doc_id],
            include=["documents", "metadatas", "embeddings"],
        )


vector_service = VectorService()