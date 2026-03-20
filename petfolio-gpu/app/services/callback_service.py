import json
import httpx


def send_success_callback(callback_url: str, job_id: str, pet_id: int, prompt: str, features: dict, image_path: str) -> None:
    with open(image_path, "rb") as f:
        files = {
            "file": ("sticker.png", f, "image/png")
        }
        data = {
            "jobId": job_id,
            "petId": str(pet_id),
            "prompt": prompt,
            "featuresJson": json.dumps(features, ensure_ascii=False),
        }
        response = httpx.post(callback_url, data=data, files=files, timeout=120.0)
        response.raise_for_status()


def send_failure_callback(callback_url: str, job_id: str, reason: str) -> None:
    response = httpx.post(
        callback_url,
        json={
            "jobId": job_id,
            "reason": reason,
        },
        timeout=30.0,
    )
    response.raise_for_status()