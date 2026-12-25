# ImgBGRemoval

Remove the background from an image in the browser. A React frontend sends the image to a FastAPI service that runs the [U²-Net](https://github.com/xuebinqin/U-2-Net) salient object detection model with PyTorch and returns a transparent PNG, WebP or JPG.

- Upload by drag and drop or file picker (PNG, JPG, WebP, up to 10 MB)
- Before/after comparison slider
- Adjustable **threshold** and **feather** to fine-tune edges, then reprocess
- Preview the cutout on transparent, white, black or a custom color
- Export as PNG (transparent), WebP, or JPG with a background color
- Session history of recent results (stored in the browser)
- Runs on CPU, uses CUDA automatically when available
- Local disk storage by default, optional S3 + CloudFront

## How it works

```mermaid
flowchart LR
    A[React app] -- "POST /api/remove-bg (multipart)" --> B[FastAPI]
    B --> C["U²-Net (PyTorch)<br/>mask at 320x320"]
    C --> D["OpenCV + NumPy<br/>resize, threshold, feather"]
    D --> E[("Local disk or S3")]
    E -- "URLs (JSON)" --> A
```

1. The browser validates the file type and size, then posts the image with the threshold, feather and output format.
2. The API validates the upload again, then runs the model once on a 320x320 version of the image.
3. The predicted mask is refined into a soft alpha channel:
   - It is normalized and resized to the original resolution.
   - A guided filter snaps it to the real edges of the photo.
   - The threshold is applied as a soft ramp, so edges stay anti-aliased.
   - Optional feathering is a Gaussian blur on the alpha.
   - Edge colors are replaced by nearby solid subject colors, which removes background halos on fur and hair.
4. The original and the result are stored. The API returns their URLs.

## Project structure

```
backend/
  main.py                FastAPI app, validation, rate limiting, CORS, cleanup loop
  core/inference.py      model loading, preprocessing, mask post-processing
  core/storage.py        local and S3 storage, expired file cleanup
  models/u2net.py        U²-Net network definition
  download_model.py      downloads and verifies the pretrained weights
  tests/                 pytest suite
frontend/
  src/pages/Index.tsx    main page and processing flow
  src/lib/               API client, validators, history, types
  src/components/        UI sections and shadcn/ui components
```

## Run locally

Requirements: Python 3.12, Node.js 18 or newer.

**Backend** (http://localhost:8000)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python download_model.py        # one time, about 176 MB
copy .env.example .env          # macOS/Linux: cp .env.example .env
uvicorn main:app --reload --port 8000
```

Check it: http://localhost:8000/health returns `{"status":"ok","device":"cpu"}`.

**Frontend** (http://localhost:5173)

```powershell
cd frontend
npm install
copy .env.example .env
npm run dev
```

## Configuration

Backend (`backend/.env`):

| Variable | Default | Description |
|----------|---------|-------------|
| `MODEL_PATH` | `models/u2net.pth` | Path to the weights |
| `STORAGE_BACKEND` | `local` | `local` or `s3` |
| `PUBLIC_BASE_URL` | `http://localhost:8000` | Base URL for local file links |
| `ALLOWED_ORIGINS` | `*` | Comma-separated list of allowed frontend origins |
| `MAX_FILE_SIZE_MB` | `10` | Upload size limit |
| `UPLOAD_TTL_HOURS` | `24` | Local mode: delete files older than this (0 disables) |
| `AWS_*`, `CLOUDFRONT_DOMAIN` | | Only for `STORAGE_BACKEND=s3` |

Frontend (`frontend/.env`): `VITE_API_BASE_URL`, the URL of the backend.

## API

`POST /api/remove-bg` with `multipart/form-data`:

| Field | Default | Description |
|-------|---------|-------------|
| `file` | required | PNG, JPG or WebP image |
| `threshold` | `0.5` | Mask threshold, 0 to 1 |
| `feather` | `0` | Edge softening, 0 to 50 |
| `outputFormat` | `png` | `png`, `webp` or `jpg` |
| `bgColor` | `#ffffff` | Fill color for JPG output |

Response:

```json
{
  "id": "uuid",
  "originalUrl": "http://localhost:8000/static/uploads/<id>_original.jpg",
  "resultUrl": "http://localhost:8000/static/uploads/<id>_result.png",
  "previewUrl": "...",
  "downloadUrl": "..."
}
```

Errors: `413` file too large, `422` unsupported or empty file, `429` rate limit (20 requests per minute per IP), `500` processing failed.
`GET /health` returns the status and the device in use.

## Tests

```powershell
cd backend
pip install -r requirements-dev.txt
pytest                # API, storage and cleanup tests, plus a real-model test if the weights exist

cd ../frontend
npm test              # validators, history and API client
```

The API tests stub the model so they run in about a second without the weights. `tests/test_model.py` runs the real model and is skipped when the weights are missing.

## Docker

```bash
cd backend
cp .env.example .env
docker compose up -d
```

The image is CPU-only. For GPU hosting, switch the base image as described at the top of the `Dockerfile`, and keep the `deploy.resources` block in `docker-compose.yml`. Remove that block to run `docker compose` on a machine without an NVIDIA GPU.

## Performance

Measured on an Intel i7-13620H (CPU only, PyTorch 2.3.1, 10 threads), model inference only, not including upload, encoding or storage:

| Image size | Inference time |
|------------|----------------|
| 640x480 | about 0.4 s |
| 1920x1080 | about 0.6 s |
| 4000x3000 | about 1.6 s |

This includes the edge refinement and color cleanup. The model always runs on a 320x320 input, so the model itself costs the same for every image size. The rest scales with the number of pixels. Encoding and storage come on top. Timings vary if other programs are using the CPU.

## Design notes

- The model is loaded once at startup and reused for every request.
- Weights are loaded with `torch.load(..., weights_only=True)` so a tampered weights file cannot execute code.
- `download_model.py` checks the file size and SHA-256 before accepting a download. The official Google Drive link is often rate limited, so it tries a Hugging Face mirror first and falls back to Drive.
- Local uploads are deleted after `UPLOAD_TTL_HOURS` by a background task. With S3, use a bucket lifecycle rule instead.

## Limitations

- U²-Net predicts its mask at 320x320, so thin structures and low-contrast areas (glass, hair against a similar background) can come out rough even after edge refinement. The refinement improves edges but does not add detail the model did not find. A dedicated matting model would do better on hair.
- Rate limiting is in memory and per process. Run one worker (as the Dockerfile does) or move the limiter to a shared store such as Redis.
- Inference runs inside the request. Under heavy load a job queue would be the next step.
- The history panel stores result URLs in the browser. After files expire, old entries stop loading.

## License

MIT, see [LICENSE](LICENSE). The U²-Net network code in `backend/models/u2net.py` comes from the U-2-Net project and remains under its Apache 2.0 license. The pretrained weights are downloaded separately and are not part of this repository.

## Author

Built by [Oussama Zbair](https://github.com/oussama-zbair). Source code: [github.com/oussama-zbair/ImgBGRemoval](https://github.com/oussama-zbair/ImgBGRemoval).

## Credits

- U²-Net: Xuebin Qin et al., "U²-Net: Going Deeper with Nested U-Structure for Salient Object Detection", Pattern Recognition 2020. Network code and pretrained weights come from [xuebinqin/U-2-Net](https://github.com/xuebinqin/U-2-Net) (Apache 2.0).
- UI components: [shadcn/ui](https://ui.shadcn.com).
