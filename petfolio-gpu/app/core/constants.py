BASE_PROMPT_TEMPLATE = (
    "Single sticker, adorable {breed_detail}{feature_suffix}, "
    "super cute pet mascot sticker, chibi character, kawaii, "
    "big head small body, tiny paws, round face, huge sparkling eyes, happy smile, "
    "front view, centered, solo, one character only, "
    "simple clean lineart, bold outline, "
    "flat cel shading, soft pastel colors, vector sticker style, "
    "thick white sticker border, isolated, plain light background, "
    "minimal details, no realism, high quality"
)

NEGATIVE_PROMPT = (
    "realistic, photorealistic, photo, photography, 3d, detailed fur texture, "
    "real dog, real puppy, real cat, natural lighting, cinematic lighting, "
    "background, scenery, floor, room, outdoors, human, person, "
    "multiple animals, multiple dogs, extra dog, duplicate, repeated character, "
    "sticker sheet, sticker pack, collage, pattern, wallpaper, crowd, "
    "text, watermark, logo, blurry, bad anatomy, extra limbs, deformed, "
    "low quality, worst quality, detailed shadows"
)

BANNED_FEATURE_WORDS = {
    "background", "floor", "room", "indoors", "outdoors", "photo",
    "realistic", "lighting", "camera angle", "full body", "sitting"
}