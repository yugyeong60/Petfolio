from pathlib import Path
from urllib.parse import urlparse

import requests


def download_image_to_local(image_url: str, output_dir: str | Path, file_name: str | None = None) -> str:
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    parsed = urlparse(image_url)

    if file_name is None:
        name_from_url = Path(parsed.path).name
        file_name = name_from_url if name_from_url else "input_image.jpg"

    output_path = output_dir / file_name

    response = requests.get(image_url, timeout=30)
    response.raise_for_status()

    output_path.write_bytes(response.content)
    return str(output_path)