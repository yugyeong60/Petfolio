import os
from pathlib import Path

os.environ["CUDA_DEVICE_ORDER"] = "PCI_BUS_ID"
os.environ["CUDA_VISIBLE_DEVICES"] = "3"

BASE_DIR = Path.cwd()
TMP_DIR = BASE_DIR / "tmp"
TMP_DIR.mkdir(parents=True, exist_ok=True)

VLM_MODEL_ID = "Qwen/Qwen2.5-VL-3B-Instruct"
BASE_MODEL_ID = "stabilityai/stable-diffusion-xl-base-1.0"
LORA_MODEL_ID = "artificialguybr/StickersRedmond"

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379/0")
REDIS_QUEUE_NAME = os.getenv("REDIS_QUEUE_NAME", "sticker_jobs")

SPRING_SUCCESS_CALLBACK_URL = os.getenv(
    "SPRING_SUCCESS_CALLBACK_URL",
    "http://localhost:8080/api/ai/sticker/result"
)
SPRING_FAILURE_CALLBACK_URL = os.getenv(
    "SPRING_FAILURE_CALLBACK_URL",
    "http://localhost:8080/api/ai/sticker/fail"
)

IMAGE_WIDTH = 1024
IMAGE_HEIGHT = 1024
GUIDANCE_SCALE = 9.0
NUM_INFERENCE_STEPS = 35
NUM_IMAGES_PER_PROMPT = 1
SEED = 1234