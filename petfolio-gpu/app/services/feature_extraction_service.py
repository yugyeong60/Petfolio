import json
import re
from pathlib import Path
from typing import Any

from app.core.constants import BANNED_FEATURE_WORDS
from app.services.breed_service import get_breed_detail


def extract_json_block(text: str) -> dict[str, object]:
    fenced = re.search(r"```json\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fenced:
        return json.loads(fenced.group(1))

    plain = re.search(r"(\{.*?\})", text, re.DOTALL)
    if plain:
        return json.loads(plain.group(1))

    raise ValueError("모델 출력에서 JSON 블록을 추출할 수 없습니다.")


def build_feature_messages(image_path: Path, breed_detail: str) -> list[dict[str, object]]:
    return [
        {
            "role": "user",
            "content": [
                {"type": "image", "path": str(image_path)},
                {
                    "type": "text",
                    "text": f"""
Look at this pet photo and extract only a few simple visual traits for character design.
Ignore background, room, floor, camera angle, lighting, and pose details.

Known breed hint: {breed_detail}

Return ONLY valid JSON in this schema:
{{
  "fur_color": [],
  "ear_shape": "",
  "face_shape": "",
  "expression": "",
  "distinctive_features": []
}}

Rules:
- Keep each value short.
- Use only visible traits.
- Do not describe scene/background.
- Do not mention realism or photo quality.
""".strip(),
                },
            ],
        }
    ]


def analyze_pet_features(vlm: Any, image_path: Path, breed_id: int) -> dict[str, object]:
    breed_detail = get_breed_detail(breed_id)
    messages = build_feature_messages(image_path, breed_detail)

    output = vlm(text=messages, max_new_tokens=180, return_full_text=False)

    if isinstance(output, list):
        raw_text = output[0].get("generated_text", "")
    else:
        raw_text = output.get("generated_text", "")

    return extract_json_block(raw_text)


def normalize_text(value: object) -> str:
    if value is None:
        return ""
    return str(value).strip().lower()


def select_feature_fragments(features: dict[str, object]) -> list[str]:
    fragments: list[str] = []

    fur_colors = features.get("fur_color", [])
    if isinstance(fur_colors, list):
        normalized_colors = []
        for item in fur_colors:
            normalized = normalize_text(item)
            if normalized:
                normalized_colors.append(normalized)

        if normalized_colors:
            fragments.append(", ".join(normalized_colors))

    for key in ("ear_shape", "face_shape", "expression"):
        value = normalize_text(features.get(key))
        if value:
            fragments.append(value)

    extra = features.get("distinctive_features", [])
    if isinstance(extra, list):
        for item in extra:
            normalized = normalize_text(item)
            if normalized:
                fragments.append(normalized)

    cleaned: list[str] = []
    for fragment in fragments:
        if any(bad in fragment for bad in BANNED_FEATURE_WORDS):
            continue
        if fragment not in cleaned:
            cleaned.append(fragment)

    return cleaned[:4]