from pathlib import Path
import os


# 기본 경로
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
INPUT_DIR = DATA_DIR / "input"
OUTPUT_DIR = DATA_DIR / "output"
DEBUG_DIR = DATA_DIR / "debug"

# 실행 시 폴더 없으면 자동 생성
INPUT_DIR.mkdir(parents=True, exist_ok=True)
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
DEBUG_DIR.mkdir(parents=True, exist_ok=True)

# Spring 서버
BASE_URL = "https://j14a608.p.ssafy.io"

POLL_PATH = "/api/v1/stickers/jobs/pending"
COMPLETE_PATH = "/api/v1/stickers/jobs/{jobId}/complete"

POLL_URL = f"{BASE_URL}{POLL_PATH}"
COMPLETE_URL_TEMPLATE = f"{BASE_URL}{COMPLETE_PATH}"

HEADERS = {
    "Content-Type": "application/json",
    "accept": "*/*",
}


# 워커
POLL_INTERVAL_SECONDS = 3
REQUEST_TIMEOUT_SECONDS = 10

# 모델
QWEN_MODEL_ID = "Qwen/Qwen2.5-VL-3B-Instruct"

BASE_GENERATOR_MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"
BASE_GENERATOR_LORA_ID = "artificialguybr/StickersRedmond"

BASE_IMAGE_SIZE = 1024
NUM_INFERENCE_STEPS = 30
GUIDANCE_SCALE = 8.0

MAX_FEATURES = 4

# S3
AWS_ACCESS_KEY = "AKIAVFPFYBF7P6KUKG4S"
AWS_SECRET_KEY = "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"
AWS_REGION = "ap-northeast-2"
S3_BUCKET_NAME = "petfolio-wedes"
S3_BASE_FOLDER = "pets"


# 디버그
SAVE_DEBUG_FILES = True