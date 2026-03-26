import gc
import re
from pathlib import Path

import torch
from diffusers import AutoPipelineForText2Image

from app.config import (
    BASE_MODEL_ID,
    LORA_MODEL_ID,
    MAX_FEATURES,
    BASE_IMAGE_SIZE,
    NUM_INFERENCE_STEPS,
    GUIDANCE_SCALE,
)

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

DEFAULT_SEED = 20260323
_TXT2IMG_PIPELINE = None


def normalize_feature_phrase(text: str) -> str:
    text = str(text).strip().lower()
    text = text.strip(",. ")
    text = re.sub(r"\s+", " ", text)

    if len(text.split()) > 6:
        text = " ".join(text.split()[:6])

    return text


def deduplicate_features(features: list[str]) -> list[str]:
    result = []
    seen = set()

    for feature in features:
        normalized_feature = normalize_feature_phrase(feature)
        if not normalized_feature:
            continue
        if normalized_feature in seen:
            continue

        seen.add(normalized_feature)
        result.append(normalized_feature)

    return result


def build_feature_summary(feature_result: dict) -> str:
    breed = str(feature_result.get("breed", "")).strip()
    features = feature_result.get("features", [])

    if not isinstance(features, list):
        features = []

    normalized_features = deduplicate_features([str(x) for x in features])[:MAX_FEATURES]

    if normalized_features:
        return f"{breed}, " + ", ".join(normalized_features)

    return breed


def build_base_prompt(feature_result: dict) -> str:
    feature_summary = build_feature_summary(feature_result)

    prompt = f"""
Sticker, cute dog character, {feature_summary},
front-facing head, seated body, slight 3/4 view,
minimal black lineart, rounded soft shape,
tiny black eyes, small black nose,
no clothes, no accessories, no props,
white outline border, no background,
flat sticker illustration
""".strip()

    return re.sub(r"\s+", " ", prompt)


def build_negative_prompt() -> str:
    return (
        "realistic, photo, photography, 3d render, hyperrealistic, "
        "clothes, shirt, dress, costume, uniform, hat, ribbon, collar, accessories, props, "
        "food, toy, furniture, background scenery, shadow, "
        "text, watermark, logo, "
        "multiple animals, extra limbs, extra eyes, extra ears, deformed face, bad anatomy, "
        "detailed fur strands, complex background, cluttered composition"
    )


def get_txt2img_pipeline():
    global _TXT2IMG_PIPELINE

    if _TXT2IMG_PIPELINE is None:
        print("🚀 3단계: SDXL 1.0 기본 모델 로딩 중...")

        pipe = AutoPipelineForText2Image.from_pretrained(
            BASE_MODEL_ID,
            torch_dtype=torch.float16 if DEVICE == "cuda" else torch.float32,
            variant="fp16" if DEVICE == "cuda" else None,
            use_safetensors=True,
        )

        pipe = pipe.to(DEVICE)

        if hasattr(pipe, "enable_vae_slicing"):
            pipe.enable_vae_slicing()

        try:
            pipe.enable_xformers_memory_efficient_attention()
            print("✅ xFormers 활성화")
        except Exception:
            print("ℹ️ xFormers 미설치 또는 비호환 - 생략")

        print("🎨 4단계: StickersRedmond LoRA 적용 중...")
        pipe.load_lora_weights(LORA_MODEL_ID)

        if DEVICE == "cuda":
            pipe.vae = pipe.vae.to(device="cuda", dtype=torch.float16)
            pipe.unet = pipe.unet.to(device="cuda", dtype=torch.float16)

            if hasattr(pipe, "text_encoder") and pipe.text_encoder is not None:
                pipe.text_encoder = pipe.text_encoder.to(device="cuda", dtype=torch.float16)

            if hasattr(pipe, "text_encoder_2") and pipe.text_encoder_2 is not None:
                pipe.text_encoder_2 = pipe.text_encoder_2.to(device="cuda", dtype=torch.float16)

        _TXT2IMG_PIPELINE = pipe

    return _TXT2IMG_PIPELINE


def generate_image(
    prompt: str,
    negative_prompt: str,
    output_path: str | Path,
    seed: int = DEFAULT_SEED,
) -> Path:
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    pipe = get_txt2img_pipeline()

    if DEVICE == "cuda":
        torch.cuda.empty_cache()
        gc.collect()
        generator = torch.Generator(device="cuda").manual_seed(seed)
    else:
        generator = torch.Generator().manual_seed(seed)

    print("✨ 5단계: 기본 캐릭터 생성 중...")

    with torch.inference_mode():
        image = pipe(
            prompt=prompt,
            negative_prompt=negative_prompt,
            num_inference_steps=NUM_INFERENCE_STEPS,
            guidance_scale=GUIDANCE_SCALE,
            width=BASE_IMAGE_SIZE,
            height=BASE_IMAGE_SIZE,
            generator=generator,
        ).images[0]

    image.save(output_path)
    print(f"🎉 생성 완료! '{output_path}' 저장됨.")

    del image
    gc.collect()
    if DEVICE == "cuda":
        torch.cuda.empty_cache()

    return output_path


def generate_base_character(
    feature_result: dict,
    output_path: str | Path,
    seed: int = DEFAULT_SEED,
) -> Path:
    prompt = build_base_prompt(feature_result=feature_result)
    negative_prompt = build_negative_prompt()

    print("\n[Base Prompt]")
    print(prompt)
    print("\n[Negative Prompt]")
    print(negative_prompt)
    print(f"\n[Seed]\n{seed}")

    return generate_image(
        prompt=prompt,
        negative_prompt=negative_prompt,
        output_path=output_path,
        seed=seed,
    )