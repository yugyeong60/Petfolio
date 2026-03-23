from pathlib import Path
import os

# =========================
# 기본 경로
# =========================
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
INPUT_DIR = DATA_DIR / "input"
OUTPUT_DIR = DATA_DIR / "output"
DEBUG_DIR = DATA_DIR / "debug"

# 실행 시 폴더 없으면 자동 생성
INPUT_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
DEBUG_DIR.mkdir(parents=True, exist_ok=True)

# =========================
# Spring 서버 설정
# =========================
BASE_URL = os.getenv("SPRING_BASE_URL", "https://j14a608.p.ssafy.io")

POLL_PATH = "/api/v1/pets/jobs/pending"
COMPLETE_PATH = "/api/v1/pets/jobs/{jobId}/complete"
FAIL_PATH = "/api/v1/pets/jobs/{jobId}/fail"

POLL_URL = f"{BASE_URL}{POLL_PATH}"
COMPLETE_URL_TEMPLATE = f"{BASE_URL}{COMPLETE_PATH}"
FAIL_URL_TEMPLATE = f"{BASE_URL}{FAIL_PATH}"

HEADERS = {
    "Content-Type": "application/json",
    "accept": "*/*",
}

# =========================
# 워커 설정
# =========================
POLL_INTERVAL_SECONDS = int(os.getenv("POLL_INTERVAL_SECONDS", "3"))
REQUEST_TIMEOUT_SECONDS = int(os.getenv("REQUEST_TIMEOUT_SECONDS", "10"))

# =========================
# 모델 설정
# =========================
QWEN_MODEL_ID = os.getenv("QWEN_MODEL_ID", "Qwen/Qwen2.5-VL-3B-Instruct")
SDXL_MODEL_ID = os.getenv("SDXL_MODEL_ID", "stabilityai/stable-diffusion-xl-base-1.0")
STICKER_LORA_ID = os.getenv("STICKER_LORA_ID", "artificialguybr/StickersRedmond")

# =========================
# S3 설정
# =========================
AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY", "")
AWS_SECRET_KEY = os.getenv("AWS_SECRET_KEY", "")
AWS_REGION = os.getenv("AWS_REGION", "ap-northeast-2")
S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME", "petfolio-wedes")
S3_BASE_FOLDER = os.getenv("S3_BASE_FOLDER", "pets")

# =========================
# 디버그 설정
# =========================
SAVE_DEBUG_FILES = os.getenv("SAVE_DEBUG_FILES", "true").lower() == "true"

# =========================
# feature extraction 설정
# =========================
MAX_FEATURES = int(os.getenv("MAX_FEATURES", "4"))

BASE_MODEL_ID = os.getenv("BASE_MODEL_ID", "stabilityai/stable-diffusion-xl-base-1.0")
LORA_MODEL_ID = os.getenv("LORA_MODEL_ID", "artificialguybr/StickersRedmond")

BASE_IMAGE_SIZE = int(os.getenv("BASE_IMAGE_SIZE", "1024"))
NUM_INFERENCE_STEPS = int(os.getenv("NUM_INFERENCE_STEPS", "30"))
GUIDANCE_SCALE = float(os.getenv("GUIDANCE_SCALE", "8.0"))