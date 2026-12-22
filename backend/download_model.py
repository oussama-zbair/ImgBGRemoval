"""
Downloads u2net.pth (U2-Net salient object detection weights, ~176MB).
Run once before starting the server: python download_model.py

Sources are tried in order. Every download is checked against the expected
size and SHA-256 before it is moved into place, so an HTML error page (for
example the Google Drive "quota exceeded" page) is never saved as the model.
"""
import hashlib
import os
import sys
import urllib.request

MODEL_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "u2net.pth")

EXPECTED_SIZE = 176_290_937
EXPECTED_SHA256 = "10025a17f49cd3208afc342b589890e402ee63123d6f2d289a4a0903695cce58"

# Official source: https://github.com/xuebinqin/U-2-Net (Google Drive, often rate limited)
GDRIVE_ID = "1ao1ovG1Qtx4b7EoskHXmi2E9rp5CHLcZ"
SOURCES = [
    "https://huggingface.co/mandresyandri/cetolog-stagging-ml/resolve/main/u2net.pth",
    f"https://drive.usercontent.google.com/download?id={GDRIVE_ID}&export=download&confirm=t",
]


def sha256_of(path: str) -> str:
    digest = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def is_valid(path: str) -> bool:
    return os.path.getsize(path) == EXPECTED_SIZE and sha256_of(path) == EXPECTED_SHA256


def progress(block_num, block_size, total_size):
    if total_size > 0:
        pct = min(block_num * block_size / total_size * 100, 100)
        bar = int(pct / 2)
        sys.stdout.write(f"\r  [{'#' * bar}{'.' * (50 - bar)}] {pct:.1f}%")
        sys.stdout.flush()


def download():
    if os.path.exists(MODEL_PATH):
        if is_valid(MODEL_PATH):
            print(f"Model already exists and is valid: {MODEL_PATH}")
            return
        print("Existing model file is invalid, downloading again.")
        os.remove(MODEL_PATH)

    os.makedirs(MODEL_DIR, exist_ok=True)
    tmp_path = MODEL_PATH + ".part"

    for url in SOURCES:
        print(f"Downloading u2net.pth (~176MB) from {url.split('?')[0]}")
        try:
            urllib.request.urlretrieve(url, tmp_path, reporthook=progress)
            print()
            if is_valid(tmp_path):
                os.replace(tmp_path, MODEL_PATH)
                print(f"Saved to {MODEL_PATH}")
                return
            print("  Downloaded file failed the size/SHA-256 check, trying next source.")
        except Exception as e:
            print(f"\n  Failed: {e}")
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

    print("\nAll sources failed. Download the file manually from:")
    print(f"  https://drive.google.com/file/d/{GDRIVE_ID}/view")
    print(f"and save it as: {MODEL_PATH}")
    sys.exit(1)


if __name__ == "__main__":
    download()
