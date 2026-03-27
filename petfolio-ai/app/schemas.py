from enum import IntEnum
from typing import Any, List

from pydantic import BaseModel, Field


class TagType(IntEnum):
    FOOD = 1        # 사료
    TREATS = 2      # 간식
    MEDICAL = 3     # 병원
    GROOMING = 4    # 미용
    TOYS = 5        # 장난감
    SUPPLIES = 6    # 용품
    PET_SITTER = 7  # 펫시터
    OTHERS = 8      # 기타

TAG_CODE_TO_NAME = {
    1: "FOOD",
    2: "TREATS",
    3: "MEDICAL",
    4: "GROOMING",
    5: "TOYS",
    6: "SUPPLIES",
    7: "PET_SITTER",
    8: "OTHERS",
}

TAG_NAME_TO_CODE = {
    "FOOD": 1,
    "TREATS": 2,
    "MEDICAL": 3,
    "GROOMING": 4,
    "TOYS": 5,
    "SUPPLIES": 6,
    "PET_SITTER": 7,
    "OTHERS": 8,
}

class AnalyzeRequest(BaseModel):
    transaction_id: str
    user_uuid: str
    merchant_name: str
    amount: int = Field(ge=0)
    transaction_date: str


class AnalyzeItem(BaseModel):
    transaction_id: str
    merchant_name: str
    amount: int = Field(ge=0)
    transaction_date: str


class AnalyzeBatchRequest(BaseModel):
    user_uuid: str
    transactions: List[AnalyzeItem]


class AnalyzeResponse(BaseModel):
    transaction_id: str
    is_pet: bool
    primary_tag: TagType | None = None


class FeedbackTag(BaseModel):
    tag: TagType
    amount: int = Field(ge=0)


class FeedbackRequest(BaseModel):
    transaction_id: str
    user_uuid: str
    merchant_name: str
    amount: int = Field(ge=0)
    transaction_date: str
    predicted_is_pet: bool
    actual_is_pet: bool
    final_tags: List[FeedbackTag] = Field(default_factory=list)


class FeedbackResponse(BaseModel):
    transaction_id: str
    saved: bool
    document: dict[str, Any]
    metadata: dict[str, Any]


class BinaryClassificationResult(BaseModel):
    is_pet: bool


class TagRecommendationResult(BaseModel):
    primary_tag: TagType