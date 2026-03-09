from enum import Enum
from typing import List, Optional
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
    is_pet: bool
    primary_tag: TagType | None = None
    candidate_tags: List[TagType] = Field(default_factory=list)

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