# ImgBGRemoval — Backend API

FastAPI backend for AI-powered background removal using U²-Net.

## Requirements

- Python 3.12+
- NVIDIA GPU recommended (falls back to CPU automatically)
- Docker + Docker Compose (for production)

## Quick Start (Local / CPU)

```bash
# 1. Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# 2. Install dependencies
pip install -r requirements.txt

# 3. Download model weights (~176MB, one-time)
python download_model.py

# 4. Configure environment
cp .env.example .env
# Edit .env — set STORAGE_BACKEND=local for local dev

# 5. Run
uvicorn main:app --reload --port 8000
```

API is now at `http://localhost:8000`
Health check: `http://localhost:8000/health`

## Docker (Production)

```bash
cp .env.example .env
# Edit .env with your settings

docker-compose up -d
```

## Storage Modes

### Local (default — no AWS needed)
Set `STORAGE_BACKEND=local` in `.env`.
Processed images are saved to `static/uploads/` and served at `/static/uploads/`.

### S3 + CloudFront
Set `STORAGE_BACKEND=s3` and fill in your AWS credentials in `.env`.
Images are uploaded to your S3 bucket and URLs are returned via CloudFront CDN.

## API Reference

### `POST /api/remove-bg`

**Form fields:**

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `file` | File | required | PNG, JPG, or WebP image |
| `threshold` | float | 0.5 | Segmentation sensitivity (0–1) |
| `feather` | int | 0 | Edge feathering amount (0–50) |
| `outputFormat` | string | png | `png`, `webp`, or `jpg` |
| `filename` | string | image | Output filename hint |
| `bgColor` | string | #ffffff | Background color (JPG only) |

**Response:**

```json
{
  "id": "uuid",
  "originalUrl": "https://...",
  "resultUrl": "https://...",
  "previewUrl": "https://...",
  "downloadUrl": "https://..."
}
```

**Error codes:**
- `413` — file too large
- `422` — unsupported file type
- `429` — rate limit exceeded (20 req/min per IP)
- `500` — processing failed

### `GET /health`

Returns `{ "status": "ok", "device": "cuda" | "cpu" }`.

## Frontend Configuration

In the frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000
```

For production, point this to your server domain.

## Model Weights

Weights are downloaded automatically when you run:

```bash
python download_model.py
```

This fetches `u2net.pth` (~176MB) from the official U²-Net Google Drive.
The Docker build also runs this automatically.

Manual download if needed: https://github.com/xuebinqin/U-2-Net
