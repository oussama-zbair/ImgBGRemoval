"""
Downloads u2net.pth from the official Google Drive source.
Run once before starting the server: python download_model.py
"""
import os
import sys
import urllib.request

MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.path.join(MODEL_DIR, "u2net.pth")

# Official U2-Net weights hosted on Google Drive (176MB)
# Source: https://github.com/xuebinqin/U-2-Net
FILE_ID = "1ao1ovG1Qtx4b7EoskHXmi2E9rp5CHLcZ"
GDRIVE_URL = f"https://drive.usercontent.google.com/download?id={FILE_ID}&export=download&confirm=t"


def download():
    if os.path.exists(MODEL_PATH):
        print(f"✓ Model already exists at {MODEL_PATH}")
        return

    os.makedirs(MODEL_DIR, exist_ok=True)
    print(f"Downloading u2net.pth (~176MB)...")
    print(f"Source: Google Drive (official U²-Net weights)")

    try:
        def progress(block_num, block_size, total_size):
            downloaded = block_num * block_size
            if total_size > 0:
                pct = min(downloaded / total_size * 100, 100)
                bar = int(pct / 2)
                sys.stdout.write(f"\r  [{'█' * bar}{'░' * (50 - bar)}] {pct:.1f}%")
                sys.stdout.flush()

        urllib.request.urlretrieve(GDRIVE_URL, MODEL_PATH, reporthook=progress)
        print(f"\n✓ Saved to {MODEL_PATH}")
    except Exception as e:
        # Clean up partial download
        if os.path.exists(MODEL_PATH):
            os.remove(MODEL_PATH)
        print(f"\n✗ Download failed: {e}")
        print("\nManual download:")
        print(f"  https://drive.google.com/file/d/{FILE_ID}/view")
        print(f"  Save as: {MODEL_PATH}")
        sys.exit(1)


if __name__ == "__main__":
    download()
