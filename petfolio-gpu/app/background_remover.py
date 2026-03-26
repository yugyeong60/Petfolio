from pathlib import Path
from io import BytesIO

from PIL import Image
from rembg import remove, new_session

_SESSION = new_session("u2netp")


def remove_background(
    input_path: str | Path,
    output_path: str | Path,
    max_size: int = 512,
) -> Path:
    input_path = Path(input_path)
    output_path = Path(output_path)

    if not input_path.exists():
        raise FileNotFoundError(f"입력 이미지가 존재하지 않습니다: {input_path}")

    output_path.parent.mkdir(parents=True, exist_ok=True)

    with Image.open(input_path) as img:
        img = img.convert("RGBA")

        if max(img.size) > max_size:
            img.thumbnail((max_size, max_size), Image.LANCZOS)
            print(f"🪄 배경 제거용 이미지 축소: {img.size}")

        buffer = BytesIO()
        img.save(buffer, format="PNG")
        input_bytes = buffer.getvalue()

    output_bytes = remove(input_bytes, session=_SESSION)

    result_img = Image.open(BytesIO(output_bytes)).convert("RGBA")
    result_img.save(output_path, format="PNG")

    print(f"✅ 배경 제거 완료: {output_path}")
    return output_path