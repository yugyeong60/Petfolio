import gc

import torch
from diffusers import AutoPipelineForText2Image
from transformers import pipeline as hf_pipeline

from app.config import (
    QWEN_MODEL_ID,
    BASE_GENERATOR_MODEL_ID,
    BASE_GENERATOR_LORA_ID,
)


class ModelRegistry:
    def __init__(self) -> None:
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.torch_dtype = torch.float16 if self.device == "cuda" else torch.float32

        self.vlm_pipeline = None
        self.base_generator_pipeline = None
        self.background_remover_session = None

    def load_all(self) -> None:
        self._load_vlm_pipeline()
        self._load_base_generator_pipeline()
        self._load_background_remover()

    def _load_vlm_pipeline(self) -> None:
        if self.vlm_pipeline is not None:
            return

        print("[model_registry] loading Qwen2.5-VL pipeline...")

        vlm_dtype = torch.bfloat16 if self.device == "cuda" else torch.float32

        self.vlm_pipeline = hf_pipeline(
            task="image-text-to-text",
            model=QWEN_MODEL_ID,
            device=0 if self.device == "cuda" else -1,
            torch_dtype=vlm_dtype,
        )

        print("[model_registry] Qwen2.5-VL pipeline loaded")

    def _load_base_generator_pipeline(self) -> None:
        if self.base_generator_pipeline is not None:
            return

        print("[model_registry] loading base generator pipeline...")

        pipe = AutoPipelineForText2Image.from_pretrained(
            BASE_GENERATOR_MODEL_ID,
            torch_dtype=self.torch_dtype,
            variant="fp16" if self.device == "cuda" else None,
            use_safetensors=True,
        )

        pipe = pipe.to(self.device)

        if hasattr(pipe, "enable_vae_slicing"):
            pipe.enable_vae_slicing()

        try:
            pipe.enable_xformers_memory_efficient_attention()
            print("[model_registry] xFormers enabled")
        except Exception:
            print("[model_registry] xFormers not available - skipped")

        if BASE_GENERATOR_LORA_ID:
            print(f"[model_registry] loading LoRA weights: {BASE_GENERATOR_LORA_ID}")
            pipe.load_lora_weights(BASE_GENERATOR_LORA_ID)

        if self.device == "cuda":
            if hasattr(pipe, "vae") and pipe.vae is not None:
                pipe.vae = pipe.vae.to(device="cuda", dtype=torch.float16)

            if hasattr(pipe, "unet") and pipe.unet is not None:
                pipe.unet = pipe.unet.to(device="cuda", dtype=torch.float16)

            if hasattr(pipe, "text_encoder") and pipe.text_encoder is not None:
                pipe.text_encoder = pipe.text_encoder.to(
                    device="cuda",
                    dtype=torch.float16,
                )

            if hasattr(pipe, "text_encoder_2") and pipe.text_encoder_2 is not None:
                pipe.text_encoder_2 = pipe.text_encoder_2.to(
                    device="cuda",
                    dtype=torch.float16,
                )

        self.base_generator_pipeline = pipe

        print("[model_registry] base generator pipeline loaded")

    def _load_background_remover(self) -> None:
        if self.background_remover_session is not None:
            return

        print("[model_registry] loading background remover...")

        try:
            from rembg import new_session

            self.background_remover_session = new_session("u2netp")
            print("[model_registry] background remover loaded")
        except Exception as e:
            self.background_remover_session = None
            print(f"[model_registry] background remover unavailable: {e}")

    def unload_all(self) -> None:
        self.vlm_pipeline = None
        self.base_generator_pipeline = None
        self.background_remover_session = None

        gc.collect()
        if torch.cuda.is_available():
            torch.cuda.empty_cache()

        print("[model_registry] all models unloaded")