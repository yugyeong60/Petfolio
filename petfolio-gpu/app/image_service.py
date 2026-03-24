from pathlib import Path
from typing import Any

from app.feature_extractor import analyze_pet_features
from app.base_generator import generate_base_character
from app.sticker_compositor import composite_all_tags

# 1) 특징 추출
def extract_pet_features(image_path: str | Path, breed_text: str) -> dict:
    
    return analyze_pet_features(
        image_path=image_path,
        breed_text=breed_text,
    )

# 2)  base character 생성
def create_base_character(
    feature_result: dict,
    output_path: str | Path,
) -> str:
    
    return generate_base_character(
        feature_result=feature_result,
        output_path=output_path,
    )

# 3) 8장 PNG 합성
def create_sticker_set(
    base_image_path: str | Path,
    detections: dict,
    output_dir: str | Path,
    file_prefix: str,
) -> list[dict]:
    
    return composite_all_tags(
        base_image_path=base_image_path,
        detections=detections,
        output_dir=output_dir,
        file_prefix=file_prefix,
    )


# 전체 파이프라인 실행 1) > 2) > 3)
def run_full_pipeline(
    image_path: str | Path,
    breed_text: str,
    detections: dict,
    output_dir: str | Path,
    file_prefix: str,
) -> dict[str, Any]:

    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    feature_result = extract_pet_features(
        image_path=image_path,
        breed_text=breed_text,
    )

    base_character_path = output_dir / f"{file_prefix}_base_character.png"

    saved_base_character_path = create_base_character(
        feature_result=feature_result,
        output_path=base_character_path,
    )

    variants = create_sticker_set(
        base_image_path=saved_base_character_path,
        detections=detections,
        output_dir=output_dir,
        file_prefix=file_prefix,
    )

    return {
        "feature_result": feature_result,
        "base_character_path": str(saved_base_character_path),
        "variants": variants,
    }