import torch

from app.core.config import (
    REDIS_QUEUE_NAME,
    REDIS_URL,
    SPRING_FAILURE_CALLBACK_URL,
    SPRING_SUCCESS_CALLBACK_URL,
)
from app.core.logging import get_logger
from app.domain.schemas import StickerJob
from app.infra.model_registry import ModelRegistry
from app.infra.redis_consumer import RedisJobConsumer
from app.services.callback_service import send_failure_callback, send_success_callback
from app.services.job_service import process_job

logger = get_logger(__name__)


def main() -> None:
    consumer = RedisJobConsumer(
        redis_url=REDIS_URL,
        queue_name=REDIS_QUEUE_NAME,
    )
    models = ModelRegistry()

    logger.info("GPU worker started")

    while True:
        raw_job = consumer.pop_job(timeout=5)
        if raw_job is None:
            continue

        failed_job_id = "unknown"

        try:
            job = StickerJob(**raw_job)
            failed_job_id = job.job_id

            result = process_job(job, models)

            send_success_callback(
                callback_url=SPRING_SUCCESS_CALLBACK_URL,
                job_id=result["job_id"],
                pet_id=result["pet_id"],
                prompt=result["prompt"],
                features=result["features"],
                image_path=result["output_path"],
            )

        except Exception as exc:
            logger.exception("Job processing failed") # 운영 장애 로그

            try:
                send_failure_callback(
                    callback_url=SPRING_FAILURE_CALLBACK_URL,
                    job_id=failed_job_id,
                    reason=f"{type(exc).__name__}: {exc}",
                )
            except Exception:
                logger.exception("Failure callback failed")  # 운영 장애 로그

            torch.cuda.empty_cache()


if __name__ == "__main__":
    main()