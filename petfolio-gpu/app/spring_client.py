import requests

from app.config import (
    POLL_URL,
    COMPLETE_URL_TEMPLATE,
    FAIL_URL_TEMPLATE,
    HEADERS,
    REQUEST_TIMEOUT_SECONDS,
)
from app.schemas import PendingJobResponse, JobCompleteRequest, JobFailRequest


def poll_job() -> PendingJobResponse | None:
    """
    Spring 서버에서 pending job 1건을 조회한다.
    
    반환:
    - PendingJobResponse: 작업 있음
    - None: 작업 없음
    예외:
    - requests.RequestException: HTTP 요청 실패
    - ValueError: 응답 파싱 실패
    """
    response = requests.get(
        POLL_URL,
        headers=HEADERS,
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    print(f"[poll] http_status={response.status_code}")

    response.raise_for_status()
    body = response.json()
    print(f"[poll] body={body}")

    if body.get("status") == 204 or body.get("data") is None:
        return None

    job = PendingJobResponse.model_validate(body["data"])
    return job


def send_complete_callback(payload: JobCompleteRequest) -> None:
    """
    작업 성공 결과를 Spring 서버로 전송한다.
    """
    url = COMPLETE_URL_TEMPLATE.format(jobId=payload.job_id)

    response = requests.post(
        url,
        headers=HEADERS,
        json=payload.model_dump(),
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    print(f"[complete] http_status={response.status_code}")
    print(f"[complete] body={response.text}")

    response.raise_for_status()


def send_fail_callback(payload: JobFailRequest) -> None:
    """
    작업 실패 결과를 Spring 서버로 전송한다.
    """
    url = FAIL_URL_TEMPLATE.format(jobId=payload.job_id)

    response = requests.post(
        url,
        headers=HEADERS,
        json=payload.model_dump(),
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    print(f"[fail] http_status={response.status_code}")
    print(f"[fail] body={response.text}")

    response.raise_for_status()