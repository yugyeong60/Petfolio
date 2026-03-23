from typing import List, Optional
from pydantic import BaseModel, Field


class PendingJobResponse(BaseModel):
    jobId: str = Field(..., description="작업 ID")
    petId: int = Field(..., description="반려동물 ID")
    breed: str = Field(..., description="품종명")
    imageUrl: Optional[str] = Field(default=None, description="입력 이미지 URL")


class StickerOutput(BaseModel):
    tag_id: int = Field(..., description="스티커 태그 ID")
    output_image_path: str = Field(..., description="생성된 이미지 경로 또는 S3 URL")


class JobCompleteRequest(BaseModel):
    job_id: str = Field(..., description="작업 ID")
    pet_id: int = Field(..., description="반려동물 ID")
    status: str = Field(default="SUCCESS", description="작업 상태")
    outputs: List[StickerOutput] = Field(..., description="생성 결과 목록")


class JobFailRequest(BaseModel):
    job_id: str = Field(..., description="작업 ID")
    pet_id: Optional[int] = Field(default=None, description="반려동물 ID")
    status: str = Field(default="FAIL", description="작업 상태")
    message: str = Field(..., description="실패 메시지")