<div align="center">

<img src="docs/banner.svg" alt="ImgBGRemoval" width="100%" />

<br />

**Upload a photo, get a clean cutout. A React app talks to a FastAPI service that runs the U²-Net model with PyTorch.**

<br />

![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
<br />
![Python](https://img.shields.io/badge/Python_3.12-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![PyTorch](https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white)
![OpenCV](https://img.shields.io/badge/OpenCV-5C3EE8?style=for-the-badge&logo=opencv&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

![License](https://img.shields.io/badge/license-MIT-3fb950?style=flat-square)
![Last commit](https://img.shields.io/github/last-commit/oussama-zbair/ImgBGRemoval?style=flat-square&color=58a6ff)
![Stars](https://img.shields.io/github/stars/oussama-zbair/ImgBGRemoval?style=flat-square&color=e3b341)

[Demo](#-demo) &nbsp;•&nbsp; [Features](#-features) &nbsp;•&nbsp; [Quick start](#-quick-start) &nbsp;•&nbsp; [How it works](#-how-it-works) &nbsp;•&nbsp; [API](#-api) &nbsp;•&nbsp; [Tests](#-tests) &nbsp;•&nbsp; [Docker](#-docker)

</div>

<br />

## 🎬 Demo

Real output of this project's pipeline on CPU, with no manual touch-up. The sample photos are the ones used on the landing page.

<div align="center">
  <img src="docs/demo.jpg" alt="Original photos on top, background removed on a transparent checkerboard below" width="100%" />
</div>

> [!NOTE]
> Results are honest, not cherry-picked. The desk stays in the portrait because the model treats it as part of the subject, and the car keeps a sliver of road at its back edge. See [Limitations](#-limitations).

<br />

## ✨ Features

| | |
|---|---|
| 📤 **Easy upload** | Drag and drop or pick a file. PNG, JPG and WebP, up to 10 MB. |
| 🎚️ **Edge controls** | Adjust **threshold** and **feather**, then reprocess. |
| 🔍 **Before / after slider** | Compare the original and the cutout in one view. |
| 🎨 **Background preview** | Check the result on transparent, white, black or any custom color. |
| 💾 **One-click download** | Saves the file straight to your device as PNG, WebP or JPG. |
| 🕘 **Session history** | Reopen recent results without uploading again. |
| 🧼 **Clean edges** | Soft alpha, guided edge refinement and background color cleanup. |
| ⚡ **CPU or GPU** | Runs on CPU, uses CUDA automatically when available. |
| 🗄️ **Flexible storage** | Local disk by default, optional S3 and CloudFront. |
| 🧹 **Auto cleanup** | Local uploads are deleted after 24 hours by default. |

<br />

## 🚀 Quick start

You need **Python 3.12** and **Node.js 18 or newer**. Open two terminals.

### 1. Backend (http://localhost:8000)

<details open>
<summary><b>Windows (PowerShell)</b></summary>

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python download_model.py        # one time, about 176 MB
copy .env.example .env
uvicorn main:app --reload --port 8000
```

</details>

<details>
<summary><b>macOS / Linux</b></summary>

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python download_model.py        # one time, about 176 MB
cp .env.example .env
uvicorn main:app --reload --port 8000
```

</details>

Check it: <http://localhost:8000/health> returns `{"status":"ok","device":"cpu"}`.

### 2. Frontend (http://localhost:5173)

```bash
cd frontend
npm install
cp .env.example .env      # Windows: copy .env.example .env
npm run dev
```

Open <http://localhost:5173> and drop in a photo.

<br />

## 🧠 How it works

```mermaid
flowchart LR
    A["🖥️ React app"] -- "POST /api/remove-bg<br/>(multipart)" --> B["⚙️ FastAPI"]
    B --> C["🧠 U²-Net<br/>PyTorch, 320x320"]
    C --> D["🪄 Edge refinement<br/>OpenCV + NumPy"]
    D --> E[("🗄️ Local disk<br/>or S3")]
    E -- "URLs (JSON)" --> A
```

| Step | What happens |
|------|--------------|
| **1. Validate** | The browser checks type and size. The server checks them again. |
| **2. Predict** | U²-Net predicts a mask of the main subject on a 320x320 copy of the image. |
| **3. Refine** | The mask is normalized, resized to the original resolution, then snapped to real photo edges with a guided filter. |
| **4. Soften** | The threshold becomes a soft ramp, so edges stay anti-aliased. Optional feathering blurs the alpha. |
| **5. Clean** | Edge colors are replaced by nearby solid subject colors, which removes background halos on fur and hair. |
| **6. Store** | The original and the result are saved. The API returns their URLs. |

<br />

## 🔌 API

`POST /api/remove-bg` with `multipart/form-data`

| Field | Default | Description |
|-------|---------|-------------|
| `file` | required | PNG, JPG or WebP image |
| `threshold` | `0.5` | Mask threshold, 0 to 1. Higher removes more. |
| `feather` | `0` | Edge softening, 0 to 50 |
| `outputFormat` | `png` | `png`, `webp` or `jpg` |
| `bgColor` | `#ffffff` | Fill color for JPG output |

```bash
curl -X POST http://localhost:8000/api/remove-bg \
  -F "file=@photo.jpg" -F "threshold=0.5" -F "feather=2" -F "outputFormat=png"
```

```json
{
  "id": "6f1c2c3e-...",
  "originalUrl": "http://localhost:8000/static/uploads/<id>_original.jpg",
  "resultUrl": "http://localhost:8000/static/uploads/<id>_result.png",
  "previewUrl": "...",
  "downloadUrl": "..."
}
```

| Status | Meaning |
|--------|---------|
| `413` | File too large |
| `422` | Unsupported type or empty file |
| `429` | Rate limit exceeded (20 requests per minute per IP) |
| `500` | Processing failed |

`GET /health` returns the status and the device in use (`cpu` or `cuda`).

<br />

## 🔧 Configuration

<details>
<summary><b>Backend</b> <code>backend/.env</code></summary>

| Variable | Default | Description |
|----------|---------|-------------|
| `MODEL_PATH` | `models/u2net.pth` | Path to the weights |
| `STORAGE_BACKEND` | `local` | `local` or `s3` |
| `PUBLIC_BASE_URL` | `http://localhost:8000` | Base URL for local file links |
| `ALLOWED_ORIGINS` | `*` | Comma-separated list of allowed frontend origins |
| `MAX_FILE_SIZE_MB` | `10` | Upload size limit |
| `UPLOAD_TTL_HOURS` | `24` | Local mode: delete files older than this (0 disables) |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_REGION`, `CLOUDFRONT_DOMAIN` | | Only for `STORAGE_BACKEND=s3` |

</details>

<details>
<summary><b>Frontend</b> <code>frontend/.env</code></summary>

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `http://localhost:8000` | URL of the backend |

</details>

<br />

## 🧪 Tests

```bash
# Backend
cd backend
pip install -r requirements-dev.txt
pytest

# Frontend
cd frontend
npm test
```

- **Backend (pytest):** API behavior, storage and cleanup, edge refinement, plus a real-model test that runs only when the weights are present. The API tests stub the model, so they finish in about a second.
- **Frontend (Vitest):** file validation, history storage, the API client and the download helper.

<br />

## 🐳 Docker

```bash
cd backend
cp .env.example .env
docker compose up -d
```

The image is CPU-only. For GPU hosting, switch the base image as described at the top of the `Dockerfile`. The `deploy.resources` block in `docker-compose.yml` reserves an NVIDIA GPU, so remove it when you run on a machine without one.

<br />

## 📊 Performance

Measured on an Intel i7-13620H, CPU only, PyTorch 2.3.1. Model inference plus edge refinement, without upload, encoding or storage.

| Image size | Time |
|------------|------|
| 640x480 | about 0.4 s |
| 1920x1080 | about 0.6 s |
| 4000x3000 | about 1.6 s |

The model always sees a 320x320 input, so its cost is the same for every image. The refinement scales with the pixel count. Timings rise if other programs are using the CPU.

<br />

## 🧱 Project structure

```text
ImgBGRemoval/
├── backend/
│   ├── main.py              FastAPI app, validation, rate limit, CORS, cleanup loop
│   ├── core/
│   │   ├── inference.py     model loading, mask refinement, color cleanup
│   │   └── storage.py       local and S3 storage, expired file cleanup
│   ├── models/u2net.py      U²-Net network definition
│   ├── download_model.py    downloads and verifies the weights
│   └── tests/               pytest suite
├── frontend/
│   └── src/
│       ├── pages/           main page and processing flow
│       ├── components/      UI sections and shadcn/ui components
│       └── lib/             API client, validators, history, download helper
└── docs/                    README images
```

<br />

## 🔒 Design notes

- The model is loaded once at startup and reused for every request.
- Weights load with `torch.load(..., weights_only=True)`, so a tampered weights file cannot run code.
- `download_model.py` checks the file size and SHA-256 before it accepts a download. The official Google Drive link is often rate limited, so it tries a Hugging Face mirror first and falls back to Drive.
- Uploads are validated on the client and again on the server. Requests are rate limited per IP.
- Local uploads are deleted after `UPLOAD_TTL_HOURS` by a background task. With S3, use a bucket lifecycle rule.

<br />

## 🚧 Limitations

- U²-Net predicts its mask at 320x320, so thin structures and low-contrast areas (glass, hair against a similar background) can come out rough even after edge refinement. Refinement improves edges, but it cannot add detail the model did not find. A dedicated matting model would do better on hair.
- Rate limiting is in memory and per process. Run one worker, as the Dockerfile does, or move the limiter to a shared store such as Redis.
- Inference runs inside the request. Under heavy load, a job queue would be the next step.
- The history panel stores result URLs in the browser. After files expire, old entries stop loading.

<br />

## 👤 Author

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/oussama-zbair">
        <img src="https://github.com/oussama-zbair.png?size=100" width="100" alt="Oussama Zbair" /><br />
        <sub><b>Oussama Zbair</b></sub>
      </a>
    </td>
    <td>
      Designed and built by <a href="https://github.com/oussama-zbair">Oussama Zbair</a>: the React frontend, the FastAPI service around the model, the edge refinement, storage, tests and Docker setup.<br /><br />
      ⭐ If this project helps you, a star on the repo is appreciated.
    </td>
  </tr>
</table>

<br />

## 📄 License

MIT, see [LICENSE](LICENSE). The U²-Net network code in `backend/models/u2net.py` comes from the U-2-Net project and stays under its Apache 2.0 license. The pretrained weights are downloaded separately and are not part of this repository.

## 🙏 Credits

- **U²-Net**: Xuebin Qin et al., "U²-Net: Going Deeper with Nested U-Structure for Salient Object Detection", Pattern Recognition, 2020. Code and pretrained weights from [xuebinqin/U-2-Net](https://github.com/xuebinqin/U-2-Net) (Apache 2.0).
- **UI components**: [shadcn/ui](https://ui.shadcn.com) and [Radix UI](https://www.radix-ui.com).
- **Icons**: [Simple Icons](https://simpleicons.org) via `react-icons`, and [Lucide](https://lucide.dev).

<div align="right"><a href="#">⬆ Back to top</a></div>
