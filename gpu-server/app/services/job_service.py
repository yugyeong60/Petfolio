import uuid
from pathlib import Path

from app.core.config import TMP_DIR
from app.infra.downloader import download_image
from app.services.feature_extraction_service import analyze_pet_features
from app.services.image_generation_service import generate_one_sticker


def process_job(job, models) -> dict:
    work_dir = TMP_DIR / job.job_id
    work_dir.mkdir(parents=True, exist_ok=True)

    input_image_path = work_dir / f"{uuid.uuid4().hex}.jpg"
    download_image(str(job.image_url), input_image_path)

    vlm = models.load_vlm()
    features = analyze_pet_features(vlm, input_image_path, job.breed_id)

    pipe = models.load_pipe()
    prompt, output_path = generate_one_sticker(
        pipe=pipe,
        job_id=job.job_id,
        breed_id=job.breed_id,
        output_dir=work_dir,
        features=features,
    )

    return {
        "job_id": job.job_id,
        "pet_id": job.pet_id,
        "features": features,
        "prompt": prompt,
        "output_path": str(output_path),
    }