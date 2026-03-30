import time

import requests

from app.config import POLL_INTERVAL_SECONDS
from app.spring_client import poll_job
from app.job_service import process_job
from app.model_registry import ModelRegistry


def main():
    try:
        model_registry = ModelRegistry()
        model_registry.load_all()
    except Exception:
        return

    while True:
        try:
            job = poll_job()

            if job is None:
                time.sleep(POLL_INTERVAL_SECONDS)
                continue

            process_job(job, model_registry)

        except requests.RequestException:
            time.sleep(POLL_INTERVAL_SECONDS)

        except Exception:
            time.sleep(POLL_INTERVAL_SECONDS)


if __name__ == "__main__":
    main()