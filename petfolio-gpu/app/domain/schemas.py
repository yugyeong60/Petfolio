from pydantic import BaseModel, HttpUrl
from typing import List


class StickerJob(BaseModel):
    job_id: str
    pet_id: int
    breed_id: int
    image_url: HttpUrl


class PetFeatures(BaseModel):
    fur_color: List[str] = []
    ear_shape: str = ""
    face_shape: str = ""
    expression: str = ""
    distinctive_features: List[str] = []