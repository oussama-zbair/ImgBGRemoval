"""
Storage backend: supports two modes:
  - local: saves files to disk, serves via /static (dev / no-AWS buyers)
  - s3:    uploads to S3, returns CloudFront or S3 URLs (production)

Controlled by env var STORAGE_BACKEND=local|s3
"""
import io
import os
import time
import uuid
from enum import Enum

import boto3
from botocore.exceptions import BotoCoreError, ClientError
from PIL import Image

STORAGE_BACKEND = os.getenv("STORAGE_BACKEND", "local")
S3_BUCKET = os.getenv("AWS_S3_BUCKET", "")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
CLOUDFRONT_DOMAIN = os.getenv("CLOUDFRONT_DOMAIN", "").rstrip("/")
LOCAL_STATIC_DIR = os.getenv("LOCAL_STATIC_DIR", "static/uploads")
PUBLIC_BASE_URL = os.getenv("PUBLIC_BASE_URL", "http://localhost:8000")

_s3_client = None


def _get_s3():
    global _s3_client
    if _s3_client is None:
        _s3_client = boto3.client("s3", region_name=AWS_REGION)
    return _s3_client


def _image_to_bytes(image: Image.Image, fmt: str, bg_color: str = "#ffffff") -> tuple[bytes, str]:
    buf = io.BytesIO()
    if fmt == "png":
        image.save(buf, format="PNG", optimize=True)
        mime = "image/png"
    elif fmt == "webp":
        image.save(buf, format="WEBP", quality=90)
        mime = "image/webp"
    else:  # jpg
        rgb = Image.new("RGB", image.size, bg_color)
        if image.mode == "RGBA":
            rgb.paste(image, mask=image.split()[3])
        else:
            rgb.paste(image)
        rgb.save(buf, format="JPEG", quality=92)
        mime = "image/jpeg"
    return buf.getvalue(), mime


def _upload_s3(data: bytes, key: str, mime: str) -> str:
    s3 = _get_s3()
    s3.put_object(
        Bucket=S3_BUCKET,
        Key=key,
        Body=data,
        ContentType=mime,
        CacheControl="public, max-age=31536000",
    )
    if CLOUDFRONT_DOMAIN:
        return f"{CLOUDFRONT_DOMAIN}/{key}"
    return f"https://{S3_BUCKET}.s3.{AWS_REGION}.amazonaws.com/{key}"


def _save_local(data: bytes, filename: str) -> str:
    os.makedirs(LOCAL_STATIC_DIR, exist_ok=True)
    path = os.path.join(LOCAL_STATIC_DIR, filename)
    with open(path, "wb") as f:
        f.write(data)
    return f"{PUBLIC_BASE_URL}/static/uploads/{filename}"


def cleanup_local(ttl_seconds: float, now: float | None = None) -> int:
    """Delete local uploads older than ttl_seconds. Returns the number of files removed.

    Only used in local storage mode. For S3, configure a bucket lifecycle rule instead.
    """
    if ttl_seconds <= 0 or not os.path.isdir(LOCAL_STATIC_DIR):
        return 0
    cutoff = (time.time() if now is None else now) - ttl_seconds
    removed = 0
    for entry in os.scandir(LOCAL_STATIC_DIR):
        if not entry.is_file() or entry.name.startswith("."):
            continue
        try:
            if entry.stat().st_mtime < cutoff:
                os.remove(entry.path)
                removed += 1
        except OSError:
            continue
    return removed


def store_images(
    original: Image.Image,
    result: Image.Image,
    output_format: str,
    bg_color: str = "#ffffff",
) -> dict:
    """Store original + result, return dict with all URLs."""
    job_id = str(uuid.uuid4())

    orig_bytes, orig_mime = _image_to_bytes(original.convert("RGB"), "jpg")
    res_bytes, res_mime = _image_to_bytes(result, output_format, bg_color)
    ext = output_format if output_format != "jpg" else "jpg"

    orig_name = f"{job_id}/original.jpg"
    res_name = f"{job_id}/result.{ext}"

    if STORAGE_BACKEND == "s3":
        original_url = _upload_s3(orig_bytes, orig_name, orig_mime)
        result_url = _upload_s3(res_bytes, res_name, res_mime)
    else:
        original_url = _save_local(orig_bytes, f"{job_id}_original.jpg")
        result_url = _save_local(res_bytes, f"{job_id}_result.{ext}")

    return {
        "id": job_id,
        "originalUrl": original_url,
        "resultUrl": result_url,
        "previewUrl": result_url,
        "downloadUrl": result_url,
    }
