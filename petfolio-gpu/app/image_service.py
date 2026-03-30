from pathlib import Path
from typing import Any

from app.base_generator import generate_base_character
from app.background_remover import remove_background
from app.feature_extractor import analyze_pet_features
from app.model_registry import ModelRegistry
from app.sticker_compositor import composite_all_tags


def extract_pet_features(
    image_path: str | Path,
    breed_text: str,
    model_registry: ModelRegistry,
) -> dict:
    """입력 이미지와 품종 정보를 바탕으로 반려동물의 외형 특징을 추출한다."""
    return analyze_pet_features(
        image_path=image_path,
        breed_text=breed_text,
        model_registry=model_registry,
    )


def create_base_character(
    feature_result: dict,
    output_path: str | Path,
    model_registry: ModelRegistry,
) -> Path:
    """추출된 외형 특징을 기반으로 기본 캐릭터 이미지를 생성한다."""
    return generate_base_character(
        feature_result=feature_result,
        output_path=output_path,
        model_registry=model_registry,
    )


def create_transparent_base_character(
    input_path: str | Path,
    output_path: str | Path,
    model_registry: ModelRegistry,
) -> Path:
    """기본 캐릭터 이미지의 배경을 제거해 투명 PNG로 저장한다."""
    return remove_background(
        input_path=input_path,
        output_path=output_path,
        model_registry=model_registry,
    )


def create_sticker_set(
    base_image_path: str | Path,
    detections: dict,
    output_dir: str | Path,
    file_prefix: str,
) -> list[dict]:
    """투명 PNG 캐릭터와 검출 좌표를 바탕으로 스티커 세트를 생성한다."""
    return composite_all_tags(
        base_image_path=base_image_path,
        detections=detections,
        output_dir=output_dir,
        file_prefix=file_prefix,
    )


def run_full_pipeline(
    image_path: str | Path,
    breed_text: str,
    detections: dict,
    output_dir: str | Path,
    file_prefix: str,
    model_registry: ModelRegistry,
) -> dict[str, Any]:
    """
    반려동물 스티커 생성 전체 파이프라인을 실행한다.

    처리 순서:
    1. 입력 이미지에서 외형 특징 추출
    2. 대표 캐릭터 이미지 생성
    3. 대표 캐릭터 배경 제거
    4. 투명 PNG를 기반으로 스티커 세트 생성
    """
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