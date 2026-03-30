import requests

from app.config import (
    POLL_URL,
    COMPLETE_URL_TEMPLATE,
    HEADERS,
    REQUEST_TIMEOUT_SECONDS,
)
from app.schemas import PendingJobResponse, JobCompleteRequest


# Spring 서버 > pending job 1건 조회
def poll_job():
    """
    반환:
    - PendingJobData: 작업 있음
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

    parsed = PendingJobResponse.model_validate(body)

    if parsed.status == 204 or parsed.data is None:
        return None

    return parsed.data


# 결과 전송 (성공/실패 공용)
def send_complete_callback(payload: JobCompleteRequest) -> None:
    url = COMPLETE_URL_TEMPLATE.format(jobId=payload.job_id)
    request_body = payload.model_dump()

    print(f"[complete] url={url}")
    print(f"[complete] request={request_body}")

    response = requests.post(
        url,
        headers=HEADERS,
        json=request_body,
        timeout=REQUEST_TIMEOUT_SECONDS,
    )
    print(f"[complete] http_status={response.status_code}")
    print(f"[complete] body={response.text}")

    response.raise_for_status()