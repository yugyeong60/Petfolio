import time
import traceback
import requests

from app.config import POLL_INTERVAL_SECONDS
from app.spring_client import poll_job
from app.job_service import process_job
from app.model_registry import ModelRegistry


def main():
    print("GPU polling worker started...")
    print("[startup] loading models...")

    try:
        model_registry = ModelRegistry()
        model_registry.load_all()
        print("[startup] models loaded successfully")
    except Exception as e:
        print(f"[startup] model loading failed: {e}")
        traceback.print_exc()
        return

    while True:
        try:
            job = poll_job()

            if job is None:
                print("[worker] no job")
                time.sleep(POLL_INTERVAL_SECONDS)
                continue

            print(f"[worker] fetched job: {job.jobId}")
            print(
                f"[worker] petId={job.petId}, "
                f"breed={job.breed}, "
                f"imageUrl={job.imageUrl}"
            )

            process_job(job, model_registry)

        except requests.RequestException as e:
            print(f"[worker] polling request error: {e}")
            time.sleep(POLL_INTERVAL_SECONDS)

        except Exception as e:
            print(f"[worker] unexpected error: {e}")
            traceback.print_exc()
            time.sleep(POLL_INTERVAL_SECONDS)


if __name__ == "__main__":
    main()