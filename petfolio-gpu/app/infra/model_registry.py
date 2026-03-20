import torch
from diffusers import StableDiffusionXLPipeline
from transformers import pipeline

from app.core.config import VLM_MODEL_ID, BASE_MODEL_ID, LORA_MODEL_ID


class ModelRegistry:
    def __init__(self):
        self.vlm = None
        self.pipe = None

    def load_vlm(self):
        if not torch.cuda.is_available():
            raise RuntimeError("CUDA GPU가 필요합니다.")

        if self.vlm is None:
            self.vlm = pipeline(
                task="image-text-to-text",
                model=VLM_MODEL_ID,
                device=0,
                dtype=torch.bfloat16,
            )
        return self.vlm

    def load_pipe(self):
        if not torch.cuda.is_available():
            raise RuntimeError("CUDA GPU가 필요합니다.")

        if self.pipe is None:
            pipe = StableDiffusionXLPipeline.from_pretrained(
                BASE_MODEL_ID,
                torch_dtype=torch.float16,
                use_safetensors=True,
                add_watermarker=False,
            )

            pipe.load_lora_weights(LORA_MODEL_ID)
            pipe.fuse_lora(lora_scale=1.0)

            pipe = pipe.to(device="cuda", dtype=torch.float16)
            pipe.vae.enable_tiling()
            pipe.vae.enable_slicing()

            self.pipe = pipe

        return self.pipe