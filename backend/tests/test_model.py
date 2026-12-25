"""Runs the real U2-Net weights. Skipped when the weights are not downloaded."""
import os

import numpy as np
import pytest
from PIL import Image, ImageDraw

from core.inference import load_model, run_inference

WEIGHTS = os.path.join(os.path.dirname(__file__), "..", "models", "u2net.pth")

pytestmark = pytest.mark.skipif(
    not os.path.exists(WEIGHTS), reason="run `python download_model.py` first"
)


def test_real_model_separates_subject_from_background():
    img = Image.new("RGB", (400, 300), (30, 120, 200))
    ImageDraw.Draw(img).ellipse((120, 70, 280, 230), fill=(240, 200, 40))

    model = load_model(WEIGHTS, "cpu")
    result = run_inference(img, model, "cpu", threshold=0.5, feather=0)

    assert result.mode == "RGBA"
    assert result.size == img.size
    alpha = np.array(result)[:, :, 3]
    assert alpha[150, 200] == 255  # centre of the subject is kept
    assert alpha[10, 10] == 0  # background corner is removed
