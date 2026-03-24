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
from app.breed_mapper import map_breed_to_english


# job 1건 처리
def process_job(job: PendingJobResponse) -> None:

    print(f"[job] start jobId={job.jobId}, petId={job.petId}")

    try:
        _validate_job_input(job)

        breed_en = map_breed_to_english(job.breed)
        print(f"[job] breed_ko={job.breed}, breed_en={breed_en}")

        local_image_path = _prepare_input_image(job)
        print(f"[job] local_image_path={local_image_path}")

        # 이후 YOLO/SAM2 결과로 교체됨
        # 현재는 fallback anchor로 합성 가능하도록 빈 dict 사용
        detections = {}

        generation_result = run_full_pipeline(
            image_path=local_image_path,
            breed_text=breed_en,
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