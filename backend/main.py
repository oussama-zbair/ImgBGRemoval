import asyncio
import os
import io
import logging
from contextlib import asynccontextmanager

from dotenv import load_dotenv
load_dotenv()

import torch
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from PIL import Image
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from starlette.requests import Request

from core.inference import load_model, run_inference
from core.storage import cleanup_local, store_images

# ── Config ────────────────────────────────────────────────────────────────────
MODEL_PATH = os.getenv("MODEL_PATH", "models/u2net.pth")
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
MAX_FILE_MB = int(os.getenv("MAX_FILE_SIZE_MB", "10"))
MAX_FILE_BYTES = MAX_FILE_MB * 1024 * 1024
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")
STORAGE_BACKEND = os.getenv("STORAGE_BACKEND", "local")
UPLOAD_TTL_HOURS = float(os.getenv("UPLOAD_TTL_HOURS", "24"))  # 0 disables cleanup
CLEANUP_INTERVAL_SECONDS = 600

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ── Rate limiter ──────────────────────────────────────────────────────────────
limiter = Limiter(key_func=get_remote_address, default_limits=["30/minute"])


# ── Lifespan: load model once at startup ─────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.path.exists(MODEL_PATH):
        raise RuntimeError(
            f"Model weights not found at '{MODEL_PATH}'.\n"
            "Run: python download_model.py"
        )
    logger.info(f"Loading U²-Net model on {DEVICE}...")
    app.state.model = load_model(MODEL_PATH, DEVICE)
    logger.info("Model ready.")

    cleanup_task = None
    if STORAGE_BACKEND == "local" and UPLOAD_TTL_HOURS > 0:
        cleanup_task = asyncio.create_task(_cleanup_loop())
    yield
    if cleanup_task:
        cleanup_task.cancel()
    logger.info("Shutting down.")


async def _cleanup_loop():
    """Periodically delete local uploads older than UPLOAD_TTL_HOURS."""
    ttl_seconds = UPLOAD_TTL_HOURS * 3600
    while True:
        removed = await asyncio.to_thread(cleanup_local, ttl_seconds)
        if removed:
            logger.info(f"Cleanup: removed {removed} expired file(s).")
        await asyncio.sleep(CLEANUP_INTERVAL_SECONDS)


# ── App ───────────────────────────────────────────────────────────────────────
app = FastAPI(title="ImgBGRemoval API", version="1.0.0", lifespan=lifespan)

app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

# Serve local uploads when STORAGE_BACKEND=local
os.makedirs("static/uploads", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")


# ── Endpoint ──────────────────────────────────────────────────────────────────
@app.post("/api/remove-bg")
@limiter.limit("20/minute")
async def remove_bg(
    request: Request,
    file: UploadFile = File(...),
    threshold: float = Form(0.5),
    feather: str = Form("0"),
    outputFormat: str = Form("png"),
    filename: str = Form("image"),
    bgColor: str = Form("#ffffff"),
):
    feather_int = int(feather) if feather.isdigit() else 0
    # Validate file type: also accept octet-stream (some browsers send this)
    allowed_types = ("image/png", "image/jpeg", "image/webp", "image/jpg", "application/octet-stream")
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=422, detail=f"Unsupported file type: {file.content_type}")

    # Read and validate file size
    contents = await file.read()
    if len(contents) == 0:
        raise HTTPException(status_code=422, detail="Empty file.")
    if len(contents) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File too large.")

    # Validate params
    threshold = max(0.0, min(1.0, threshold))
    feather = max(0, min(50, feather_int))
    if outputFormat not in ("png", "webp", "jpg"):
        outputFormat = "png"

    try:
        buf = io.BytesIO(contents)
        original = Image.open(buf)
        original.load()
        original = original.convert("RGBA") if outputFormat == "png" else original.convert("RGB")
        original.load()
        result = run_inference(original, request.app.state.model, DEVICE, threshold, feather)
        urls = store_images(original, result, outputFormat, bgColor)
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Processing failed")
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

    return urls


@app.get("/health")
async def health():
    return {"status": "ok", "device": DEVICE}
