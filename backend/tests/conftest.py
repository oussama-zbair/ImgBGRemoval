import io

import pytest
from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

import main
from core import storage


def make_png(size=(64, 48)) -> bytes:
    """A small test image: a yellow disc on a blue background."""
    img = Image.new("RGB", size, (30, 120, 200))
    ImageDraw.Draw(img).ellipse((16, 8, 48, 40), fill=(240, 200, 40))
    buf = io.BytesIO()
    img.save(buf, "PNG")
    return buf.getvalue()


@pytest.fixture
def upload_dir(tmp_path, monkeypatch):
    path = tmp_path / "uploads"
    path.mkdir()
    monkeypatch.setattr(storage, "LOCAL_STATIC_DIR", str(path))
    monkeypatch.setattr(storage, "STORAGE_BACKEND", "local")
    return path


@pytest.fixture
def client(tmp_path, upload_dir, monkeypatch):
    """API client with the model stubbed out, so tests are fast and need no weights."""
    fake_weights = tmp_path / "u2net.pth"
    fake_weights.write_bytes(b"stub")

    def fake_inference(image, model, device, threshold=0.5, feather=0):
        rgba = image.convert("RGBA")
        rgba.putalpha(255)
        return rgba

    monkeypatch.setattr(main, "MODEL_PATH", str(fake_weights))
    monkeypatch.setattr(main, "load_model", lambda path, device: object())
    monkeypatch.setattr(main, "run_inference", fake_inference)
    monkeypatch.setattr(main, "UPLOAD_TTL_HOURS", 0)  # no background cleanup in tests
    main.limiter.reset()

    with TestClient(main.app) as c:
        yield c
