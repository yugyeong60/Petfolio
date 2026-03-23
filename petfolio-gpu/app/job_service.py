from pathlib import Path
from urllib.parse import urlparse

import requests

from app.config import INPUT_DIR, OUTPUT_DIR, S3_BASE_FOLDER
from app.schemas import (
    PendingJobResponse,
    StickerOutput,
    JobCompleteRequest,
    JobFailRequest,
)
from app.spring_client import send_complete_callback, send_fail_callback
from app.image_service import run_full_pipeline
from app.s3_client import upload_file


def process_job(job: PendingJobResponse) -> None:
    """
    job 1건을 처리한다.

    처리 순서:
    1. 입력 검증
    2. 입력 이미지 로컬 준비 (URL이면 다운로드, 로컬 경로면 그대로 사용)
    3. 특징 추출
    4. base character 생성
    5. overlay 8장 합성
    6. 8개 결과 이미지를 S3 업로드
    7. success callback 전송

    실패 시 fail callback 전송
    """
    print(f"[job] start jobId={job.jobId}, petId={job.petId}")

    try:
        _validate_job_input(job)

        local_image_path = _prepare_input_image(job)
        print(f"[job] local_image_path={local_image_path}")

        # TODO:
        # 나중에 YOLO/SAM2 결과로 교체
        # 현재는 fallback anchor로 합성 가능하도록 빈 dict 사용
        detections = {}

        generation_result = run_full_pipeline(
            image_path=local_image_path,
            breed_text=job.breed,
            detections=detections,
            output_dir=OUTPUT_DIR / job.jobId,
            file_prefix=job.jobId,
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

        fail_payload = JobFailRequest(
            job_id=job.jobId,
            pet_id=job.petId,
            status="FAIL",
            message=str(e),
        )

        try:
            send_fail_callback(fail_payload)
        except Exception as callback_error:
            print(f"[job] fail callback error: {callback_error}")

        raise


def _validate_job_input(job: PendingJobResponse) -> None:
    """
    job 처리 전에 최소 입력값을 검증한다.
    """
    if not job.jobId:
        raise ValueError("jobId is missing")

    if job.petId is None:
        raise ValueError("petId is missing")

    if not job.breed:
        raise ValueError("breed is missing")

    if not job.imageUrl:
        raise ValueError("imageUrl is missing")


def _prepare_input_image(job: PendingJobResponse) -> str:
    """
    imageUrl이 URL이면 다운로드해서 로컬 파일로 저장하고,
    로컬 경로면 존재 여부 확인 후 그대로 사용한다.
    """
    image_source = job.imageUrl

    if image_source.startswith("http://") or image_source.startswith("https://"):
        return _download_image_to_local(
            image_url=image_source,
            output_dir=INPUT_DIR / job.jobId,
            file_name="input_image.jpg",
        )

    local_path = Path(image_source)
    if not local_path.exists():
        raise FileNotFoundError(f"image file not found: {local_path}")

    return str(local_path)


def _download_image_to_local(
    image_url: str,
    output_dir: str | Path,
    file_name: str | None = None,
) -> str:
    """
    외부 URL 이미지를 로컬 경로로 다운로드한다.
    """
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    parsed = urlparse(image_url)

    if file_name is None:
        name_from_url = Path(parsed.path).name
        file_name = name_from_url if name_from_url else "input_image.jpg"

    output_path = output_dir / file_name

    response = requests.get(image_url, timeout=30)
    response.raise_for_status()

    output_path.write_bytes(response.content)
    return str(output_path)


def _upload_variant_results_to_s3(
    job_id: str,
    pet_id: int,
    variants: list[dict],
) -> list[StickerOutput]:
    """
    로컬에 생성된 8개 결과 이미지를 S3에 업로드하고,
    callback payload용 StickerOutput 리스트를 반환한다.
    """
    outputs: list[StickerOutput] = []

    for variant in variants:
        tag_id = variant["tag_id"]
        local_path = variant["output_path"]

        s3_key = f"{S3_BASE_FOLDER}/pets/{pet_id}/jobs/{job_id}/tag_{tag_id}.png"
        s3_url = upload_file(local_path, s3_key=s3_key)

        outputs.append(
            StickerOutput(
                tag_id=tag_id,
                output_image_path=s3_url,
            )
        )

    return outputs