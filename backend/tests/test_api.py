import os

import main
from tests.conftest import make_png


def post_image(client, content=None, content_type="image/png", **data):
    content = make_png() if content is None else content
    return client.post(
        "/api/remove-bg",
        files={"file": ("test.png", content, content_type)},
        data={"outputFormat": "png", "filename": "test", **data},
    )


def test_health(client):
    body = client.get("/health").json()
    assert body["status"] == "ok"
    assert body["device"] in ("cpu", "cuda")


def test_remove_bg_returns_urls_and_stores_files(client, upload_dir):
    res = post_image(client)
    assert res.status_code == 200
    body = res.json()
    assert set(body) == {"id", "originalUrl", "resultUrl", "previewUrl", "downloadUrl"}
    assert body["resultUrl"].endswith(f"{body['id']}_result.png")
    assert sorted(os.listdir(upload_dir)) == [
        f"{body['id']}_original.jpg",
        f"{body['id']}_result.png",
    ]


def test_remove_bg_supports_webp_and_jpg_output(client):
    assert post_image(client, outputFormat="webp").json()["resultUrl"].endswith(".webp")
    assert post_image(client, outputFormat="jpg", bgColor="#ff0000").json()["resultUrl"].endswith(".jpg")


def test_unknown_output_format_falls_back_to_png(client):
    assert post_image(client, outputFormat="bmp").json()["resultUrl"].endswith(".png")


def test_rejects_unsupported_content_type(client):
    res = post_image(client, content=b"hello", content_type="text/plain")
    assert res.status_code == 422


def test_rejects_empty_file(client):
    assert post_image(client, content=b"").status_code == 422


def test_rejects_file_over_size_limit(client, monkeypatch):
    monkeypatch.setattr(main, "MAX_FILE_BYTES", 10)
    assert post_image(client).status_code == 413


def test_invalid_image_bytes_return_500_with_message(client):
    res = post_image(client, content=b"not an image")
    assert res.status_code == 500
    assert "Processing failed" in res.json()["detail"]


def test_cors_allows_configured_origin(client):
    res = client.options(
        "/api/remove-bg",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"},
    )
    assert res.status_code == 200
    assert res.headers["access-control-allow-origin"] in ("http://localhost:5173", "*")
