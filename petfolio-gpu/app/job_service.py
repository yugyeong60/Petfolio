from pathlib import Path
from urllib.parse import urlparse

import requests

from app.breed_mapper import map_breed_to_english
from app.config import INPUT_DIR, OUTPUT_DIR, S3_BASE_FOLDER
from app.image_service import run_full_pipeline
from app.model_registry import ModelRegistry
from app.s3_client import upload_file
from app.schemas import (
    JobCompleteRequest,
    PendingJobData,
    StickerOutput,
)
from app.spring_client import send_complete_callback


def process_job(job: PendingJobData, model_registry: ModelRegistry) -> None:
    print(f"[job] start jobId={job.jobId}, petId={job.petId}")

    try:
        _validate_job_input(job)

        breed_en = map_breed_to_english(job.breed)
        print(f"[job] breed_ko={job.breed}, breed_en={breed_en}")

        local_image_path = _prepare_input_image(job)
        print(f"[job] local_image_path={local_image_path}")

        # 이후 YOLO / SAM2 결과로 교체 예정
        # 현재는 fallback anchor를 사용하기 위해 빈 dict 전달
        detections = {}

        generation_result = run_full_pipeline(
            image_path=local_image_path,
            breed_text=breed_en,
            detections=detections,
            output_dir=OUTPUT_DIR / job.jobId,
            file_prefix=job.jobId,
            model_registry=model_registry,
        )

        print(f"[job] generation_result={generation_result}")

        outputs = _upload_variant_results_to_s3(
            job_id=job.jobId,
            pet_id=job.petId,
            variants=generation_result["variants"],
        )

        complete_payload = JobCompleteRequest(
            job_id=job.jobId,
            pet_id=job.petId,
            status="SUCCESS",
            outputs=outputs,
        )

        send_complete_callback(complete_payload)
        print(f"[job] success jobId={job.jobId}")

    except Exception as e:
        print(f"[job] fail jobId={job.jobId}, error={e}")

        fail_payload = JobCompleteRequest(
            job_id=job.jobId,
            pet_id=job.petId,
            status="FAIL",
            outputs=[],
        )

        try:
            send_complete_callback(fail_payload)
        except Exception as callback_error:
            print(f"[job] fail callback error: {callback_error}")

        raise


def _validate_job_input(job: PendingJobData) -> None:
    if job is None:
        raise ValueError("job is None")

    if not job.jobId:
        raise ValueError("jobId is required")

    if job.petId is None:
        raise ValueError("petId is required")

    if not job.breed:
        raise ValueError("breed is required")

    if not job.imageUrl:
        raise ValueError("imageUrl is required")


def _prepare_input_image(job: PendingJobData) -> Path:
    """
    job.imageUrl이 URL이면 INPUT_DIR에 다운로드하고,
    로컬 경로면 그대로 Path로 반환한다.
    """
    image_src = str(job.imageUrl).strip()
    if not image_src:
        raise ValueError("imageUrl is empty")

    INPUT_DIR.mkdir(parents=True, exist_ok=True)

    if image_src.startswith("http://") or image_src.startswith("https://"):
        parsed = urlparse(image_src)
        original_name = Path(parsed.path).name

        if not original_name:
            original_name = f"{job.jobId}.jpg"

        local_path = INPUT_DIR / f"{job.jobId}_{original_name}"

        response = requests.get(image_src, timeout=30)
        response.raise_for_status()
        local_path.write_bytes(response.content)

        return local_path

    local_path = Path(image_src)
    if not local_path.exists():
        raise FileNotFoundError(f"input image not found: {local_path}")

    return local_path


def _upload_variant_results_to_s3(
    job_id: str,
    pet_id: int,
    variants: list[dict],
) -> list[StickerOutput]:
    """
    run_full_pipeline()의 variants 결과를 순회하면서
    생성된 이미지를 S3에 업로드한 뒤 StickerOutput 리스트로 변환한다.

    variants 예시:
    [
        {"tag_id": 1, "output_path": ".../xxx_1.png"},
        {"tag_id": 2, "output_path": ".../xxx_2.png"},
    ]
    """
    outputs: list[StickerOutput] = []

    for variant in variants:
        tag_id = variant["tag_id"]
        local_output_path = Path(variant["output_path"])

        if not local_output_path.exists():
            raise FileNotFoundError(
                f"generated image not found: {local_output_path}"
            )

        s3_key = f"{S3_BASE_FOLDER}/{job_id}/{local_output_path.name}"
        uploaded_url = upload_file(local_output_path, s3_key)

        outputs.append(
            StickerOutput(
                pet_id=pet_id,
                tag_id=tag_id,
                output_image_path=uploaded_url,
            )
        )

    return outputs