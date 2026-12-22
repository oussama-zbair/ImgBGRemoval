import cv2
import numpy as np
import torch
from PIL import Image
from torchvision import transforms

from models.u2net import U2NET

_model = None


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


def _postprocess_mask(mask: torch.Tensor, original_size: tuple, threshold: float) -> np.ndarray:
    mask_np = mask.squeeze().cpu().numpy()
    mask_np = cv2.resize(mask_np, original_size, interpolation=cv2.INTER_LINEAR)
    return (mask_np > threshold).astype(np.uint8)


def apply_feather(alpha: np.ndarray, feather: int) -> np.ndarray:
    """Gaussian blur on alpha edges for smooth feathering."""
    if feather <= 0:
        return alpha
    ksize = feather * 2 + 1
    blurred = cv2.GaussianBlur(alpha.astype(np.float32), (ksize, ksize), 0)
    return np.clip(blurred, 0, 255).astype(np.uint8)


def run_inference(
    image: Image.Image,
    model: U2NET,
    device: str,
    threshold: float = 0.5,
    feather: int = 0,
) -> Image.Image:
    """Run U²-Net inference and return RGBA image with background removed."""
    original_size = (image.width, image.height)
    input_tensor = _preprocess(image).to(device)

    with torch.no_grad():
        d0, *_ = model(input_tensor)
        raw_mask = d0[:, 0, :, :]

    binary_mask = _postprocess_mask(raw_mask, original_size, threshold)
    alpha = (binary_mask * 255).astype(np.uint8)
    alpha = apply_feather(alpha, feather)

    rgba = np.array(image.convert("RGBA"))
    rgba[:, :, 3] = alpha
    return Image.fromarray(rgba, "RGBA")
