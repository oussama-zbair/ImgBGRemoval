import numpy as np

from core.inference import (
    decontaminate_colors,
    guided_filter,
    refine_alpha,
)


def test_refine_alpha_is_soft_not_binary():
    # A blurry 320x320 mask: left half background, right half subject, soft transition.
    ramp = np.clip((np.arange(320, dtype=np.float32) - 150) / 20, 0, 1)
    mask = np.tile(ramp, (320, 1))
    image = np.zeros((200, 300, 3), dtype=np.uint8)
    image[:, 150:] = 255

    alpha = refine_alpha(mask, image, threshold=0.5)

    assert alpha.shape == (200, 300)
    assert alpha.min() == 0.0 and alpha.max() == 1.0
    assert ((alpha > 0) & (alpha < 1)).any()  # anti-aliased edge, not just 0 and 1


def test_higher_threshold_removes_more():
    mask = np.tile(np.linspace(0, 1, 320, dtype=np.float32), (320, 1))
    image = np.full((100, 100, 3), 128, dtype=np.uint8)
    low = refine_alpha(mask, image, threshold=0.3).mean()
    high = refine_alpha(mask, image, threshold=0.7).mean()
    assert high < low


def test_flat_mask_gives_empty_alpha():
    image = np.full((50, 50, 3), 100, dtype=np.uint8)
    alpha = refine_alpha(np.full((320, 320), 0.4, dtype=np.float32), image, threshold=0.5)
    assert alpha.max() == 0.0


def test_guided_filter_follows_guide_edge():
    guide = np.zeros((60, 60), dtype=np.float32)
    guide[:, 30:] = 1.0
    # Source edge is misplaced by 4 pixels, the guide has the real edge.
    src = np.zeros((60, 60), dtype=np.float32)
    src[:, 34:] = 1.0
    out = guided_filter(guide, src, radius=6, eps=1e-4)
    assert out[30, 31] > src[30, 31] + 0.3  # pulled toward the guide edge
    assert out[30, 20] < 0.2


def test_decontaminate_replaces_background_colored_fringe():
    # Red subject; the soft edge pixels were contaminated with green background.
    image = np.zeros((40, 40, 3), dtype=np.uint8)
    image[:, :] = (0, 200, 0)
    image[:, 10:30] = (220, 0, 0)
    image[:, 9] = (110, 100, 0)  # mixed pixel on the left edge
    alpha = np.zeros((40, 40), dtype=np.float32)
    alpha[:, 10:30] = 1.0
    alpha[:, 9] = 0.5

    out = decontaminate_colors(image, alpha)

    assert tuple(out[20, 20]) == (220, 0, 0)  # solid interior unchanged
    r, g, b = out[20, 9]
    assert r > 200 and g < 20  # fringe now takes the subject color, not green
