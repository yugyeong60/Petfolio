from pathlib import Path
from typing import Any

import torch

from app.core.config import (
    GUIDANCE_SCALE,
    IMAGE_HEIGHT,
    IMAGE_WIDTH,
    NUM_IMAGES_PER_PROMPT,
    NUM_INFERENCE_STEPS,
    SEED,
)
from app.core.constants import NEGATIVE_PROMPT
from app.services.prompt_service import build_prompt


def generate_one_sticker(
    pipe: Any,
    job_id: str,
    breed_id: int,
    output_dir: Path,
    features: dict[str, object] | None = None,
) -> tuple[str, Path]:
    prompt = build_prompt(breed_id, features)

    generator = torch.Generator(device="cuda").manual_seed(SEED)

    image = pipe(
        prompt=prompt,
        negative_prompt=NEGATIVE_PROMPT,
        width=IMAGE_WIDTH,
        height=IMAGE_HEIGHT,
        guidance_scale=GUIDANCE_SCALE,
        num_inference_steps=NUM_INFERENCE_STEPS,
        num_images_per_prompt=NUM_IMAGES_PER_PROMPT,
        generator=generator,
    ).images[0]

    output_path = output_dir / f"{job_id}_sticker.png"
    image.save(output_path)

    return prompt, output_path