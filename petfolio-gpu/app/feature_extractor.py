import json
import re
from pathlib import Path

from PIL import Image

from app.config import MAX_FEATURES
from app.model_registry import ModelRegistry


def clean_feature_text(text: str) -> str:
    text = text.strip()
    text = re.sub(r"```json\s*|\s*```", "", text, flags=re.IGNORECASE)
    text = re.sub(r"```", "", text)
    text = text.replace("\n", " ")
    text = re.sub(r"\s+", " ", text).strip()
    return text


def try_parse_json(text: str):
    try:
        return json.loads(text)
    except Exception:
        return None


def normalize_feature_phrase(text: str) -> str:
    text = text.strip().lower()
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


def extract_features_from_text(text: str, max_features: int = 4) -> list[str]:
    text = clean_feature_text(text)

    parts = [part.strip() for part in text.split(",") if part.strip()]

    cleaned = []
    for part in parts:
        part = normalize_feature_phrase(part)
        if not part:
            continue

        banned = [
            "pose",
            "background",
            "lighting",
            "camera",
            "emotion",
            "cute",
            "sticker",
            "dog",
            "pet",
            "breed",
            "size",
        ]
        if any(word in part for word in banned):
            continue

        cleaned.append(part)

    cleaned = deduplicate_features(cleaned)
    return cleaned[:max_features]


def build_feature_result(
    parsed_or_text,
    breed_text: str,
    max_features: int = 4,
) -> dict:
    features = []

    if isinstance(parsed_or_text, dict):
        raw_features = parsed_or_text.get("features", [])

        if isinstance(raw_features, list):
            features = [str(x) for x in raw_features]
        elif isinstance(raw_features, str):
            features = [raw_features]
    else:
        features = extract_features_from_text(
            str(parsed_or_text),
            max_features=max_features,
        )

    features = deduplicate_features(features)[:max_features]

    return {
        "breed": breed_text,
        "features": features,
    }


def analyze_pet_features(
    image_path: str | Path,
    breed_text: str,
    model_registry: ModelRegistry,
) -> dict:
    image_path = Path(image_path)

    if not image_path.exists():
        raise FileNotFoundError(f"image file not found: {image_path}")

    image = Image.open(image_path).convert("RGB")
    image_to_text = model_registry.vlm_pipeline

    prompt = f"""
You are extracting visual appearance keywords for a pet sticker generator.

Given:
- pet breed: {breed_text}
- pet image: attached image

Your job:
1. Extract only stable visual traits that should remain fixed in the character.
2. Return at most 4 short appearance keywords.
3. Focus only on appearance such as:
   - coat color
   - fur pattern
   - ear shape
   - face shape
   - eye/nose traits
4. Do NOT mention pose, background, camera angle, lighting, size, or emotion.
5. Each feature must be short, ideally 2 to 5 words.
6. Output JSON only in this exact format:

{{
  "features": [
    "...",
    "...",
    "...",
    "..."
  ]
}}
""".strip()

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "image", "image": image},
                {"type": "text", "text": prompt},
            ],
        }
    ]

    print("🧠 2단계: 외형 특징 추출 중...")
    result = image_to_text(
        text=messages,
        max_new_tokens=64,
        do_sample=False,
        return_full_text=False,
    )

    if isinstance(result, list) and len(result) > 0:
        if "generated_text" in result[0]:
            raw_text = result[0]["generated_text"]
        else:
            raw_text = str(result[0])
    else:
        raw_text = str(result)

    raw_text = clean_feature_text(raw_text)
    parsed = try_parse_json(raw_text)

    feature_result = build_feature_result(
        parsed if parsed else raw_text,
        breed_text=breed_text,
        max_features=MAX_FEATURES,
    )

    print("✅ 추출된 특징:")
    print(feature_result)

    return feature_result