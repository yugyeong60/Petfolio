from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image

BASE_DIR = Path(__file__).resolve().parent.parent
OVERLAYS_DIR = BASE_DIR / "assets" / "overlays"


# =========================
# tag_id -> overlay / anchor 매핑
# =========================
OVERLAY_CONFIG = {
    1: {"file": "1.png", "anchor": "front_paw", "scale": 0.90, "offset": (0, 10)},
    2: {"file": "2.png", "anchor": "mouth",     "scale": 0.75, "offset": (0, 0)},
    3: {"file": "3.png", "anchor": "paw",       "scale": 0.85, "offset": (0, 5)},
    4: {"file": "4.png", "anchor": "ear",       "scale": 0.85, "offset": (0, -20)},
    5: {"file": "5.png", "anchor": "mouth",     "scale": 0.75, "offset": (0, 0)},
    6: {"file": "6.png", "anchor": "front_paw", "scale": 0.95, "offset": (0, 10)},
    7: {"file": "7.png", "anchor": "back_body", "scale": 1.10, "offset": (0, 0)},
    8: {"file": "8.png", "anchor": "back_body", "scale": 1.10, "offset": (0, -20)},
}

# detection이 없을 때 대충 붙일 위치
FALLBACK_ANCHORS = {
    "front_paw": (0.42, 0.78),
    "mouth": (0.50, 0.35),
    "paw": (0.62, 0.82),
    "ear": (0.38, 0.18),
    "back_body": (0.58, 0.58),
}


# =========================
# 기본 유틸
# =========================
def load_rgba_image(image_path: str | Path) -> Image.Image:
    return Image.open(image_path).convert("RGBA")


def ensure_bbox(bbox: List[int] | Tuple[int, int, int, int]) -> Tuple[int, int, int, int]:
    if len(bbox) != 4:
        raise ValueError(f"bbox length must be 4, got: {bbox}")
    x1, y1, x2, y2 = bbox
    return int(x1), int(y1), int(x2), int(y2)


def bbox_center(bbox: List[int] | Tuple[int, int, int, int]) -> Tuple[int, int]:
    x1, y1, x2, y2 = ensure_bbox(bbox)
    return (x1 + x2) // 2, (y1 + y2) // 2


def bbox_size(bbox: List[int] | Tuple[int, int, int, int]) -> Tuple[int, int]:
    x1, y1, x2, y2 = ensure_bbox(bbox)
    return max(1, x2 - x1), max(1, y2 - y1)


def get_fallback_anchor_point(base_size: Tuple[int, int], anchor_name: str) -> Tuple[int, int]:
    width, height = base_size
    rx, ry = FALLBACK_ANCHORS[anchor_name]
    return int(width * rx), int(height * ry)


def get_anchor_point(
    detections: Dict[str, List[int]],
    base_size: Tuple[int, int],
    anchor_name: str,
) -> Tuple[int, int]:
    if detections and anchor_name in detections and detections[anchor_name]:
        return bbox_center(detections[anchor_name])
    return get_fallback_anchor_point(base_size, anchor_name)


def get_anchor_box_size(
    detections: Dict[str, List[int]],
    base_size: Tuple[int, int],
    anchor_name: str,
) -> Tuple[int, int]:
    if detections and anchor_name in detections and detections[anchor_name]:
        return bbox_size(detections[anchor_name])

    width, height = base_size

    if anchor_name == "mouth":
        return int(width * 0.12), int(height * 0.10)
    if anchor_name == "ear":
        return int(width * 0.14), int(height * 0.12)
    if anchor_name in ("front_paw", "paw"):
        return int(width * 0.16), int(height * 0.14)
    if anchor_name == "back_body":
        return int(width * 0.32), int(height * 0.26)

    return int(width * 0.15), int(height * 0.15)


# =========================
# 크기 계산
# =========================
def compute_overlay_size(
    overlay_img: Image.Image,
    anchor_box_size: Tuple[int, int],
    scale: float,
) -> Tuple[int, int]:
    anchor_w, anchor_h = anchor_box_size

    target_w = max(1, int(anchor_w * scale))
    ratio = overlay_img.height / overlay_img.width
    target_h = max(1, int(target_w * ratio))

    # 너무 작아지는 거 방지
    target_w = max(target_w, 24)
    target_h = max(target_h, 24)

    return target_w, target_h


def resize_overlay(
    overlay_img: Image.Image,
    anchor_box_size: Tuple[int, int],
    scale: float,
) -> Image.Image:
    target_w, target_h = compute_overlay_size(
        overlay_img=overlay_img,
        anchor_box_size=anchor_box_size,
        scale=scale,
    )
    return overlay_img.resize((target_w, target_h), Image.LANCZOS)


# =========================
# 위치 계산
# =========================
def compute_paste_position(
    anchor_point: Tuple[int, int],
    overlay_size: Tuple[int, int],
    offset: Tuple[int, int] = (0, 0),
) -> Tuple[int, int]:
    ax, ay = anchor_point
    ow, oh = overlay_size
    ox, oy = offset

    x = int(ax - ow / 2 + ox)
    y = int(ay - oh / 2 + oy)
    return x, y


def clamp_position(
    pos: Tuple[int, int],
    overlay_size: Tuple[int, int],
    base_size: Tuple[int, int],
) -> Tuple[int, int]:
    x, y = pos
    ow, oh = overlay_size
    bw, bh = base_size

    x = max(0, min(x, bw - ow))
    y = max(0, min(y, bh - oh))
    return x, y


# =========================
# 합성
# =========================
def alpha_composite_overlay(
    base_img: Image.Image,
    overlay_img: Image.Image,
    paste_pos: Tuple[int, int],
) -> Image.Image:
    result = base_img.copy()
    result.alpha_composite(overlay_img, dest=paste_pos)
    return result


def composite_tag_overlay(
    base_image_path: str | Path,
    detections: Dict[str, List[int]],
    tag_id: int,
    output_path: str | Path,
) -> str:
    if tag_id not in OVERLAY_CONFIG:
        raise ValueError(f"unsupported tag_id: {tag_id}")

    config = OVERLAY_CONFIG[tag_id]
    overlay_path = OVERLAYS_DIR / config["file"]

    if not overlay_path.exists():
        raise FileNotFoundError(f"overlay not found: {overlay_path}")

    base_img = load_rgba_image(base_image_path)
    overlay_img = load_rgba_image(overlay_path)

    base_size = base_img.size
    anchor_name = config["anchor"]
    scale = config["scale"]
    offset = config["offset"]

    anchor_point = get_anchor_point(
        detections=detections,
        base_size=base_size,
        anchor_name=anchor_name,
    )
    anchor_box_size = get_anchor_box_size(
        detections=detections,
        base_size=base_size,
        anchor_name=anchor_name,
    )

    resized_overlay = resize_overlay(
        overlay_img=overlay_img,
        anchor_box_size=anchor_box_size,
        scale=scale,
    )

    paste_pos = compute_paste_position(
        anchor_point=anchor_point,
        overlay_size=resized_overlay.size,
        offset=offset,
    )
    paste_pos = clamp_position(
        pos=paste_pos,
        overlay_size=resized_overlay.size,
        base_size=base_size,
    )

    result = alpha_composite_overlay(
        base_img=base_img,
        overlay_img=resized_overlay,
        paste_pos=paste_pos,
    )

    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    result.save(output_path)

    return str(output_path)


def composite_all_tags(
    base_image_path: str | Path,
    detections: Dict[str, List[int]],
    output_dir: str | Path,
    file_prefix: str = "sticker",
) -> list[dict]:
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    results = []

    for tag_id in range(1, 9):
        output_path = output_dir / f"{file_prefix}_{tag_id}.png"

        saved_path = composite_tag_overlay(
            base_image_path=base_image_path,
            detections=detections,
            tag_id=tag_id,
            output_path=output_path,
        )

        results.append(
            {
                "tag_id": tag_id,
                "output_path": saved_path,
            }
        )

    return results