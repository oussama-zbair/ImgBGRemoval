import cv2
import numpy as np
import torch
from PIL import Image
from torchvision import transforms

from models.u2net import U2NET

_model = None

# Width of the soft transition around the threshold (in mask units, 0 to 1).
SOFT_EDGE = 0.15


def load_model(model_path: str, device: str) -> U2NET:
    global _model
    if _model is None:
        net = U2NET(3, 1)
        net.load_state_dict(torch.load(model_path, map_location=device, weights_only=True))
        net.eval()
        net.to(device)
        _model = net
    return _model


def _preprocess(image: Image.Image) -> torch.Tensor:
    transform = transforms.Compose([
        transforms.Resize((320, 320)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406],
                             std=[0.229, 0.224, 0.225]),
    ])
    return transform(image.convert("RGB")).unsqueeze(0)


def _normalize_mask(mask: np.ndarray) -> np.ndarray:
    """Stretch the prediction to the full 0..1 range, as in the original U2-Net demo."""
    lo, hi = float(mask.min()), float(mask.max())
    if hi - lo < 1e-6:
        return np.zeros_like(mask)
    return (mask - lo) / (hi - lo)


def guided_filter(guide: np.ndarray, src: np.ndarray, radius: int, eps: float) -> np.ndarray:
    """Edge-aware smoothing (He et al.): makes `src` follow the edges of `guide`.

    Both inputs are float32 arrays in 0..1 with the same shape.
    """
    ksize = (2 * radius + 1, 2 * radius + 1)

    def box(x):
        return cv2.boxFilter(x, -1, ksize, normalize=True, borderType=cv2.BORDER_REPLICATE)

    mean_g, mean_s = box(guide), box(src)
    var_g = box(guide * guide) - mean_g * mean_g
    cov_gs = box(guide * src) - mean_g * mean_s
    a = cov_gs / (var_g + eps)
    b = mean_s - a * mean_g
    return box(a) * guide + box(b)


def refine_alpha(
    mask_small: np.ndarray,
    image_rgb: np.ndarray,
    threshold: float,
) -> np.ndarray:
    """Turn the 320x320 model output into a full-resolution soft alpha (float 0..1)."""
    height, width = image_rgb.shape[:2]
    mask = _normalize_mask(mask_small)
    mask = cv2.resize(mask, (width, height), interpolation=cv2.INTER_CUBIC)
    mask = np.clip(mask, 0.0, 1.0).astype(np.float32)

    # Snap the soft mask to real image edges.
    gray = cv2.cvtColor(image_rgb, cv2.COLOR_RGB2GRAY).astype(np.float32) / 255.0
    radius = max(4, int(min(height, width) * 0.01))
    mask = np.clip(guided_filter(gray, mask, radius, eps=1e-3), 0.0, 1.0)

    # Threshold with a soft ramp instead of a hard cut, so edges stay anti-aliased.
    low = threshold - SOFT_EDGE
    alpha = np.clip((mask - low) / (2 * SOFT_EDGE), 0.0, 1.0)
    return alpha.astype(np.float32)


def apply_feather(alpha: np.ndarray, feather: int) -> np.ndarray:
    """Gaussian blur on alpha edges for smooth feathering."""
    if feather <= 0:
        return alpha
    ksize = feather * 2 + 1
    blurred = cv2.GaussianBlur(alpha.astype(np.float32), (ksize, ksize), 0)
    return blurred.astype(alpha.dtype)


def decontaminate_colors(image_rgb: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    """Replace edge colors with nearby solid foreground colors to remove background halos.

    image_rgb: uint8 HxWx3, alpha: float32 HxW in 0..1. Returns uint8 HxWx3.
    """
    height, width = alpha.shape
    core = (alpha >= 0.98).astype(np.float32)
    core = cv2.erode(core, np.ones((3, 3), np.uint8), iterations=1)

    # The color estimate is smooth, so compute it on a reduced image for speed.
    scale = max(1, min(height, width) // 400)
    small_size = (max(1, width // scale), max(1, height // scale))
    rgb = image_rgb.astype(np.float32)
    small_core = cv2.resize(core, small_size, interpolation=cv2.INTER_AREA)
    small_rgb = cv2.resize(rgb * core[..., None], small_size, interpolation=cv2.INTER_AREA)

    k = max(5, int(min(small_size[1], small_size[0]) * 0.01) * 2 + 1)
    num = cv2.GaussianBlur(small_rgb, (k, k), 0)
    den = cv2.GaussianBlur(small_core, (k, k), 0)
    num = cv2.resize(num, (width, height), interpolation=cv2.INTER_LINEAR)
    den = cv2.resize(den, (width, height), interpolation=cv2.INTER_LINEAR)

    usable = (core == 0) & (den > 1e-3)
    estimate = num / np.maximum(den, 1e-3)[..., None]
    out = np.where(usable[..., None], estimate, rgb)
    return np.clip(out, 0, 255).astype(np.uint8)


def run_inference(
    image: Image.Image,
    model: U2NET,
    device: str,
    threshold: float = 0.5,
    feather: int = 0,
) -> Image.Image:
    """Run U²-Net inference and return RGBA image with background removed."""
    input_tensor = _preprocess(image).to(device)

    with torch.no_grad():
        d0, *_ = model(input_tensor)
        raw_mask = d0[:, 0, :, :].squeeze().cpu().numpy()

    rgb = np.array(image.convert("RGB"))
    alpha = refine_alpha(raw_mask, rgb, threshold)
    alpha = apply_feather(alpha, feather)

    rgb = decontaminate_colors(rgb, alpha)
    rgba = np.dstack([rgb, (alpha * 255 + 0.5).astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA")
