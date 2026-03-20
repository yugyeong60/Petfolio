from app.core.constants import BASE_PROMPT_TEMPLATE
from app.services.breed_service import get_breed_detail
from app.services.feature_extraction_service import select_feature_fragments


def build_prompt(
    breed_id: int,
    features: dict | None = None,
) -> str:
    breed_detail = get_breed_detail(breed_id)

    feature_suffix = ""
    if features:
        feature_fragments = select_feature_fragments(features)
        if feature_fragments:
            feature_suffix = ", " + ", ".join(feature_fragments)

    return BASE_PROMPT_TEMPLATE.format(
        breed_detail=breed_detail,
        feature_suffix=feature_suffix,
    )