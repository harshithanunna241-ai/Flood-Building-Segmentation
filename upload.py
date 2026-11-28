
from pathlib import Path
from io import BytesIO
from uuid import uuid4

from fastapi import APIRouter, UploadFile, File, HTTPException
from PIL import Image, UnidentifiedImageError

router = APIRouter(
    prefix="/api/v1/images",
    tags=["Image Upload"]
)

PROJECT_ROOT = Path(__file__).resolve().parents[3]
UPLOAD_DIR = PROJECT_ROOT / "artifacts" / "uploads"

MAX_FILE_SIZE = 15 * 1024 * 1024

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):

    allowed_content_types = {
        "image/jpeg",
        "image/png"
    }

    if file.content_type not in allowed_content_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG and PNG images are allowed."
        )

    image_bytes = await file.read(MAX_FILE_SIZE + 1)

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 15 MB."
        )

    try:
        with Image.open(BytesIO(image_bytes)) as image:
            image.verify()

        with Image.open(BytesIO(image_bytes)) as image:
            image_format = image.format
            width, height = image.size

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a valid supported image."
        )

    if image_format not in ("JPEG", "PNG"):
        raise HTTPException(
            status_code=400,
            detail="Only JPEG and PNG image content is supported."
        )

    if width <= 0 or height <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid image dimensions."
        )

    extension = ".jpg" if image_format == "JPEG" else ".png"

    image_id = str(uuid4())
    saved_filename = image_id + extension

    save_path = UPLOAD_DIR / saved_filename
    save_path.write_bytes(image_bytes)

    return {
        "success": True,
        "message": "Image uploaded successfully.",
        "image_id": image_id,
        "original_filename": file.filename,
        "saved_filename": saved_filename,
        "content_type": file.content_type,
        "image_format": image_format,
        "width": width,
        "height": height,
        "size_bytes": len(image_bytes),
        "status": "uploaded",
        "prediction_status": "pending"
    }
