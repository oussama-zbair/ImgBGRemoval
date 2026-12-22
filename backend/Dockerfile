# ── CPU build (default) — works on Railway, Render, Fly.io, VPS ──────────────
# For GPU hosting, switch FROM line to: pytorch/pytorch:2.3.1-cuda12.1-cudnn8-runtime
# and replace the pip install block with: pip install -r requirements.txt
FROM python:3.12-slim

WORKDIR /app

# System deps for OpenCV + PyTorch CPU
RUN apt-get update && apt-get install -y --no-install-recommends \
    libglib2.0-0 libsm6 libxrender1 libxext6 libgomp1 \
    && rm -rf /var/lib/apt/lists/*

# Install PyTorch CPU-only first (avoids pulling the full CUDA build)
RUN pip install --no-cache-dir \
    torch==2.3.1+cpu torchvision==0.18.1+cpu \
    --index-url https://download.pytorch.org/whl/cpu

# Install remaining Python deps
COPY requirements.txt .
RUN pip install --no-cache-dir \
    fastapi==0.115.0 \
    uvicorn[standard]==0.30.6 \
    python-multipart==0.0.9 \
    Pillow==10.4.0 \
    opencv-python-headless==4.10.0.84 \
    numpy==1.26.4 \
    boto3==1.35.0 \
    python-dotenv==1.0.1 \
    slowapi==0.1.9

# Copy source
COPY . .

# Download model weights at build time (~176MB, one-time)
RUN python download_model.py

# Create static dir for local storage mode
RUN mkdir -p static/uploads

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"]
