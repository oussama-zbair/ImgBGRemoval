import os
import time

from core import storage
from core.inference import apply_feather
import numpy as np


def touch(path, age_seconds):
    path.write_bytes(b"x")
    mtime = time.time() - age_seconds
    os.utime(path, (mtime, mtime))


def test_cleanup_removes_only_expired_files(upload_dir):
    touch(upload_dir / "old_result.png", age_seconds=3 * 3600)
    touch(upload_dir / "new_result.png", age_seconds=60)
    touch(upload_dir / ".gitkeep", age_seconds=10 * 3600)

    removed = storage.cleanup_local(ttl_seconds=3600)

    assert removed == 1
    assert sorted(os.listdir(upload_dir)) == [".gitkeep", "new_result.png"]


def test_cleanup_disabled_when_ttl_is_zero(upload_dir):
    touch(upload_dir / "old_result.png", age_seconds=100 * 3600)
    assert storage.cleanup_local(ttl_seconds=0) == 0
    assert os.listdir(upload_dir) == ["old_result.png"]


def test_apply_feather_zero_is_a_no_op():
    alpha = np.array([[0, 255], [255, 0]], dtype=np.uint8)
    assert (apply_feather(alpha, 0) == alpha).all()


def test_apply_feather_softens_hard_edges():
    alpha = np.zeros((20, 20), dtype=np.uint8)
    alpha[:, 10:] = 255
    blurred = apply_feather(alpha, 3)
    assert 0 < blurred[10, 10] < 255
