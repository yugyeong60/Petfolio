from pathlib import Path
import mimetypes

import boto3

from app.config import (
    AWS_ACCESS_KEY,
    AWS_SECRET_KEY,
    AWS_REGION,
    S3_BUCKET_NAME,
    S3_BASE_FOLDER,
)


_s3_client = boto3.client(
    "s3",
    region_name=AWS_REGION,
    aws_access_key_id=AWS_ACCESS_KEY,
    aws_secret_access_key=AWS_SECRET_KEY,
)


# S3 저장 및 url 반환
def upload_file(file_path: str | Path, s3_key: str | None = None) -> str:

    file_path = Path(file_path)

    if not file_path.exists():
        raise FileNotFoundError(f"file not found: {file_path}")

    if s3_key is None:
        s3_key = f"{S3_BASE_FOLDER}/{file_path.name}"

    content_type, _ = mimetypes.guess_type(str(file_path))
    extra_args = {}

    if content_type:
        extra_args["ContentType"] = content_type

    _s3_client.upload_file(
        str(file_path),
        S3_BUCKET_NAME,
        s3_key,
        ExtraArgs=extra_args,
    )

    return build_s3_url(s3_key)

# S3 object key를 public URL 형태로 반환
def build_s3_url(s3_key: str) -> str:

    return f"https://{S3_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{s3_key}"