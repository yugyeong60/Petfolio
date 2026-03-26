from pathlib import Path
from typing import Any

from app.base_generator import generate_base_character
from app.background_remover import remove_background
from app.feature_extractor import analyze_pet_features
from app.model_registry import ModelRegistry
from app.sticker_compositor import composite_all_tags


# 1) 특징 추출
def extract_pet_features(
    image_path: str | Path,
    breed_text: str,
    model_registry: ModelRegistry,
) -> dict:
    return analyze_pet_features(
        image_path=image_path,
        breed_text=breed_text,
        model_registry=model_registry,
    )


# 2) base character 생성
def create_base_character(
    feature_result: dict,
    output_path: str | Path,
    model_registry: ModelRegistry,
) -> Path:
    return generate_base_character(
        feature_result=feature_result,
        output_path=output_path,
        model_registry=model_registry,
    )


# 3) 배경 제거
def create_transparent_base_character(
    input_path: str | Path,
    output_path: str | Path,
    model_registry: ModelRegistry,
) -> Path:
    return remove_background(
        input_path=input_path,
        output_path=output_path,
        model_registry=model_registry,
    )


# 4) 8장 PNG 합성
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


# 전체 파이프라인 실행
# 1) 특징 추출
# 2) 대표 캐릭터 생성
# 3) 대표 캐릭터 배경 제거
# 4) 투명 PNG 기준 8장 합성
def run_full_pipeline(
    image_path: str | Path,
    breed_text: str,
    detections: dict,
    output_dir: str | Path,
    file_prefix: str,
    model_registry: ModelRegistry,
) -> dict[str, Any]:
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    feature_result = extract_pet_features(
        image_path=image_path,
        breed_text=breed_text,
        model_registry=model_registry,
    )

    base_raw_path = output_dir / f"{file_prefix}_base_character_raw.png"
    base_cutout_path = output_dir / f"{file_prefix}_base_character.png"

    saved_base_raw_path = create_base_character(
        feature_result=feature_result,
        output_path=base_raw_path,
        model_registry=model_registry,
    )

    saved_base_cutout_path = create_transparent_base_character(
        input_path=saved_base_raw_path,
        output_path=base_cutout_path,
        model_registry=model_registry,
    )

    variants = create_sticker_set(
        base_image_path=saved_base_cutout_path,
        detections=detections,
        output_dir=output_dir,
        file_prefix=file_prefix,
    )

    return {
        "feature_result": feature_result,
        "base_character_raw_path": str(saved_base_raw_path),
        "base_character_path": str(saved_base_cutout_path),
        "variants": variants,
    }