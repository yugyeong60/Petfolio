from enum import Enum
from typing import List

from pydantic import BaseModel, Field


class TagType(str, Enum):
    MEDICAL = "MEDICAL"
    FOOD = "FOOD"
    TREATS = "TREATS"
    TOYS = "TOYS"
    GROOMING = "GROOMING"
    HYGIENE = "HYGIENE"
    SUPPLIES = "SUPPLIES"
    OTHERS = "OTHERS"


class AnalyzeRequest(BaseModel):
    transaction_id: str
    user_uuid: str
    merchant_name: str
    amount: int = Field(ge=0)


class AnalyzeResponse(BaseModel):
    transaction_id: str
    primary_tag: TagType
    candidate_tags: List[TagType]


class FeedbackTag(BaseModel):
    tag: TagType
    amount: int = Field(ge=0)


class FeedbackRequest(BaseModel):
    transaction_id: str
    user_uuid: str
    merchant_name: str
    final_tags: List[FeedbackTag]


class FeedbackResponse(BaseModel):
    transaction_id: str
    saved: bool
    document: str
    metadata: dict