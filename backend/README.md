<div align="center">

# ⚙️ ImgBGRemoval Backend

**FastAPI service that removes image backgrounds with U²-Net and PyTorch.**

![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![NumPy](https://img.shields.io/badge/NumPy-4DABCF?style=for-the-badge&logo=numpy&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![pytest](https://img.shields.io/badge/pytest-0A9EDC?style=for-the-badge&logo=pytest&logoColor=white)

[Quick start](#-quick-start) &nbsp;•&nbsp; [Endpoints](#-endpoints) &nbsp;•&nbsp; [Pipeline](#-pipeline) &nbsp;•&nbsp; [Configuration](#-configuration) &nbsp;•&nbsp; [Tests](#-tests) &nbsp;•&nbsp; [Structure](#-structure)

</div>

> [!TIP]
> The full project overview, demo images and design notes are in the [root README](../README.md).

<br />

## 🚀 Quick start

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python download_model.py         # one time, about 176 MB, size and SHA-256 are verified
cp .env.example .env             # Windows: copy .env.example .env
uvicorn main:app --reload --port 8000
```

Wait for `Model ready.` in the log, then open <http://localhost:8000/health>. Interactive API docs are at <http://localhost:8000/docs>.

<br />

## 🔌 Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/remove-bg` | Remove the background from an uploaded image |
| `GET` | `/health` | Status and device (`cpu` or `cuda`) |
| `GET` | `/static/uploads/<file>` | Stored images (local storage mode only) |

### `POST /api/remove-bg`

`multipart/form-data` fields:

| Field | Default | Description |
|-------|---------|-------------|
| `file` | required | PNG, JPG or WebP image |
| `threshold` | `0.5` | Mask threshold, 0 to 1 (clamped) |
| `feather` | `0` | Edge softening, 0 to 50 (clamped) |
| `outputFormat` | `png` | `png`, `webp` or `jpg`. Anything else falls back to `png`. |
| `filename` | `image` | Filename hint |
| `bgColor` | `#ffffff` | Fill color for JPG output |

```bash
curl -X POST http://localhost:8000/api/remove-bg \
  -F "file=@photo.jpg" -F "outputFormat=png" -F "feather=2"
```

| Status | Meaning |
|--------|---------|
| `200` | URLs of the original and the result |
| `413` | File larger than `MAX_FILE_SIZE_MB` |
| `422` | Unsupported file type or empty file |
| `429` | More than 20 requests per minute from one IP |
| `500` | Processing failed |

<br />

## 🧠 Pipeline

```mermaid
flowchart LR
    A[Upload] --> B[Validate<br/>type and size]
    B --> C["U²-Net<br/>320x320 mask"]
    C --> D["Normalize + resize<br/>to original"]
    D --> E["Guided filter<br/>snap to photo edges"]
    E --> F["Soft threshold<br/>+ optional feather"]
    F --> G["Color cleanup<br/>remove halos"]
    G --> H[("Store<br/>disk or S3")]
```

The code lives in [`core/inference.py`](core/inference.py). The main functions are `refine_alpha`, `guided_filter` and `decontaminate_colors`.

<br />

## 🔧 Configuration

Copy `.env.example` to `.env`.

| Variable | Default | Description |
|----------|---------|-------------|
| `MODEL_PATH` | `models/u2net.pth` | Path to the weights |
| `STORAGE_BACKEND` | `local` | `local` or `s3` |
| `PUBLIC_BASE_URL` | `http://localhost:8000` | Base URL for local file links |
| `ALLOWED_ORIGINS` | `*` | Comma-separated list of allowed frontend origins |
| `MAX_FILE_SIZE_MB` | `10` | Upload size limit |
| `UPLOAD_TTL_HOURS` | `24` | Local mode: delete files older than this (0 disables) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_REGION`, `CLOUDFRONT_DOMAIN` | | Only for `STORAGE_BACKEND=s3` |

### Storage modes

| Mode | Where files go | Cleanup |
|------|----------------|---------|
| `local` | `static/uploads/`, served at `/static/uploads/` | Automatic, after `UPLOAD_TTL_HOURS` |
| `s3` | Your S3 bucket, returned as S3 or CloudFront URLs | Use a bucket lifecycle rule |

> [!IMPORTANT]
> Many hosts reset the disk on every redeploy, which would erase local uploads. For a real deployment, use `s3` or attach a persistent volume. With S3, allow `GET` from your frontend origin in the bucket CORS rules so the Download button can save files directly.

<br />

## 🧪 Tests

```bash
pip install -r requirements-dev.txt
pytest
```

| File | Covers |
|------|--------|
| `tests/test_api.py` | Health, upload flow, output formats, bad type, empty file, size limit, corrupt image, CORS |
| `tests/test_storage.py` | Expired file cleanup and feathering |
| `tests/test_inference.py` | Soft alpha, threshold behavior, guided filter, color cleanup |
| `tests/test_model.py` | Real U²-Net run on a test image. Skipped when the weights are missing. |

The API tests stub the model, so they run in about a second and need no weights.

<br />

## 🐳 Docker

```bash
docker compose up -d
```

The `Dockerfile` builds a CPU-only image and downloads the weights at build time. The `deploy.resources` block in `docker-compose.yml` reserves an NVIDIA GPU, so remove it on a machine without one.

<br />

## 🧱 Structure

```text
backend/
├── main.py              FastAPI app, validation, rate limit, CORS, cleanup loop
├── core/
│   ├── inference.py     model loading, mask refinement, color cleanup
│   └── storage.py       local and S3 storage, expired file cleanup
├── models/u2net.py      U²-Net network definition (from the U-2-Net project)
├── download_model.py    downloads and verifies the weights
├── tests/               pytest suite
├── Dockerfile
└── docker-compose.yml
```

<div align="center">

Built by [Oussama Zbair](https://github.com/oussama-zbair) &nbsp;•&nbsp; [MIT License](../LICENSE)

</div>
