"""Builds the dinosaur landscape behind the site: public/images/scenery/*.webp

Run `python3 scripts/scenery/build.py` after changing it (needs pillow, numpy and scipy).
A real photo of a smoking volcano over misty jungle, toned green, with dinosaurs and prehistoric
plants standing in its mist. See README.md beside this file for where the pictures come from.

  day-far, day-mid, day-near        home, intro, proof, contact and the opening
  night-far, night-mid, night-near  the same place at night, behind the projects
  herd, grazers, volcano, herd-night  strips along the bottom of the plain sections
"""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, gaussian_filter, zoom

HERE = Path(__file__).parent
OUT = HERE / "../../public/images/scenery"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 2400, 1350
rng = np.random.default_rng(5)


def noise(h, w, scale, octaves=4):
    """Soft cloud-like noise, 0 to 1."""
    out = np.zeros((h, w))
    for o in range(octaves):
        s = max(2, scale / 2**o)
        grid = rng.random((int(h / s) + 3, int(w / s) + 3))
        out += zoom(grid, (h / (grid.shape[0] - 1), w / (grid.shape[1] - 1)), order=3)[:h, :w] / 2**o
    return (out - out.min()) / (out.max() - out.min())


def ramp(v, stops):
    """Maps brightness 0..1 to colours."""
    at = [s[0] for s in stops]
    cols = np.array([[int(s[1][i : i + 2], 16) for i in (1, 3, 5)] for s in stops], float)
    return np.stack([np.interp(v, at, cols[:, i]) for i in range(3)], -1)


# White text is read on top of these, so the brightest sky stops well short of white.
DAY = [(0, "#0d1308"), (0.3, "#1e2a10"), (0.6, "#364a1b"), (0.85, "#4d6726"), (1, "#5f7a2e")]
NIGHT = [(0, "#0b0c08"), (0.3, "#12150c"), (0.6, "#1c2212"), (0.85, "#293118"), (1, "#353f1d")]
PALE = [(0, "#c3cda0"), (0.5, "#dde4c6"), (1, "#ffffff")]
DUSK = [(0, "#2c3319"), (0.5, "#202515"), (1, "#111111")]


def photo():
    im = Image.open(HERE / "volcano.jpg").convert("L")
    a = np.asarray(im, float) / 255
    for x in (143, 207):  # two utility poles: not very Cretaceous
        l, r = a[345:420, x - 6 : x - 5], a[345:420, x + 6 : x + 7]
        t = np.linspace(0, 1, 11)[None]
        a[345:420, x - 5 : x + 6] = l * (1 - t) + r * t + rng.normal(0, 0.02, (75, 11))
    return a


def resize(a, w, h):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype("uint8")).resize((w, h), Image.LANCZOS), float) / 255


PLANTS = {"treefern", "cycad", "ferns"}


def figure(name, width, flip=False, turn=0):
    """One silhouette as (mask, light): animals rounded out and lit from the sun on the left,
    plants nearly flat against the light behind them."""
    im = Image.open(HERE / f"{name}.png")
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = im.resize((int(width), int(width * im.height / im.width)), Image.LANCZOS)
    if turn:
        im = im.rotate(turn, Image.BICUBIC, expand=True)
    pad = 8
    m = np.pad(np.asarray(im, float) / 255, pad)
    if name in PLANTS:
        depth = noise(*m.shape, width * 0.22, 5)
        leaf = gaussian_filter(m, width * 0.012)  # thin leaf edges let light through
        return m, np.clip(0.75 * depth**1.5 + 0.55 * (1 - leaf), 0, 1)
    d = distance_transform_edt(m > 0.5)
    r = max(4, width * 0.07)
    bulge = np.sqrt(np.clip(1 - (1 - np.clip(d / r, 0, 1)) ** 2, 0, 1)) * r
    bulge = gaussian_filter(bulge, width * 0.006)
    skin = gaussian_filter(rng.normal(0, 1, m.shape), (1.1, 1.8))
    skin2 = noise(*m.shape, max(8, width * 0.05))
    bulge += skin * 0.7 + skin2 * width * 0.004
    gy, gx = np.gradient(bulge)
    n = np.sqrt(gx**2 + gy**2 + 1)
    light = (gx * 0.5 + gy * 0.72 + 0.48) / n
    return m, np.clip(light, 0, 1)


def put(layer, fig, x, feet, dark, bright, mist=0.0, mist_light=0.8, soft=0.0):
    """Stands a figure on the layer. `mist` hides its feet, as a share of its height."""
    light, alpha = layer
    m, l = fig
    if soft:
        m, l = gaussian_filter(m, soft), gaussian_filter(l, soft)
    h, w = m.shape
    tone = dark + (bright - dark) * l
    if mist:
        t = np.clip((np.linspace(0, 1, h)[:, None] - (1 - mist)) / mist, 0, 1)
        t = np.clip(t * (0.75 + 0.6 * noise(h, w, w / 3)), 0, 1)
        tone = tone * (1 - t) + mist_light * t
        m = m * (1 - t**1.3)
    x0, y0 = int(x), int(feet - h)
    a, b = max(0, y0), min(light.shape[0], y0 + h)
    c, e = max(0, x0), min(light.shape[1], x0 + w)
    if a >= b or c >= e:
        return
    s = (slice(a, b), slice(c, e))
    q = (slice(a - y0, b - y0), slice(c - x0, e - x0))
    k = m[q]
    under = alpha[s]
    total = k + under * (1 - k)
    light[s] = np.where(total > 0, (tone[q] * k + light[s] * under * (1 - k)) / np.maximum(total, 1e-6), 0)
    alpha[s] = total


def empty(w=W, h=H):
    return np.zeros((h, w)), np.zeros((h, w))


def save(name, light, stops, alpha=None, quality=80):
    grain = rng.normal(0, 0.012, light.shape)
    rgb = ramp(np.clip(light + grain, 0, 1), stops)
    if alpha is None:
        im = Image.fromarray(np.clip(rgb, 0, 255).astype("uint8"))
    else:
        im = Image.fromarray(np.dstack([rgb, np.clip(alpha, 0, 1) * 255]).clip(0, 255).astype("uint8"))
    im.save(OUT / f"{name}.webp", quality=quality, method=6, alpha_quality=85)
    print(name, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


def landscape():
    src = photo()
    far = resize(src[6 : 6 + 576], W, H)
    soft = gaussian_filter(far, 5)
    far = far + (far - soft) * 0.5  # crisper after enlarging
    y = np.linspace(0, 1, H)[:, None]
    far = np.clip(far, 0, 1) ** 0.82
    # Mist pooling over the jungle, where the dinosaurs stand.
    clouds = noise(H, W, 520, 5)
    pool = np.exp(-(((y - 0.74) / 0.09) ** 2)) * np.clip(clouds * 1.5 - 0.25, 0, 1) * 0.6
    far = far * (1 - pool) + 0.8 * pool

    mid = empty()
    put(mid, figure("flyer", 190, turn=52), 1560, 500, 0.0, 0.3)
    put(mid, figure("flyer", 110, turn=40), 1440, 300, 0.12, 0.4)
    put(mid, figure("flyer", 84, turn=-48), 660, 420, 0.2, 0.45)
    put(mid, figure("longneck", 430), 80, 985, 0.3, 0.75, 0.3)
    put(mid, figure("longneck", 800), 300, 1075, 0.08, 0.72, 0.26)
    put(mid, figure("crested", 330, True), 1440, 1040, 0.25, 0.75, 0.3)
    put(mid, figure("longneck", 560, True), 1720, 1020, 0.2, 0.72, 0.3)
    # A thin veil of mist drifts in front of them.
    veil = np.exp(-(((y - 0.8) / 0.05) ** 2)) * np.clip(noise(H, W, 420, 5) * 1.9 - 0.75, 0, 1) * 0.6
    light, alpha = mid
    total = veil + alpha * (1 - veil)
    light[:] = (0.82 * veil + light * alpha * (1 - veil)) / np.maximum(total, 1e-6)
    alpha[:] = total

    near = empty()
    put(near, figure("threehorn", 520), 1500, 1255, 0.0, 0.62, 0.12, 0.3)
    put(near, figure("treefern", 640), -190, 1330, 0.0, 0.5, soft=1.2)
    put(near, figure("treefern", 760, True), 1960, 1390, 0.0, 0.5, soft=1.5)
    put(near, figure("cycad", 430), 250, 1400, 0.0, 0.5, soft=1.0)
    put(near, figure("cycad", 360, True), 1180, 1440, 0.0, 0.5, soft=1.0)
    put(near, figure("ferns", 460), 800, 1440, 0.0, 0.45, soft=1.2)
    put(near, figure("cycad", 420, True), 1760, 1420, 0.0, 0.5, soft=1.2)
    # The ground darkens toward the bottom edge.
    g = np.broadcast_to(np.clip((y - 0.86) / 0.14, 0, 1) ** 1.4 * 0.85, (H, W))
    light, alpha = near
    total = alpha + g * (1 - alpha)
    light[:] = (light * alpha + 0.06 * g * (1 - alpha)) / np.maximum(total, 1e-6)
    alpha[:] = total

    for name, stops in (("day", DAY), ("night", NIGHT)):
        save(f"{name}-far", far, stops, quality=76)
        save(f"{name}-mid", mid[0], stops, mid[1])
        save(f"{name}-near", near[0], stops, near[1])


def strips():
    """The horizon of the same photo, fading up into the page, with a few animals on it."""
    w, h = 1920, 300
    src = photo()
    casts = {
        "herd": [("longneck", 450, 1120, False), ("longneck", 270, 820, False), ("treefern", 170, 170, False), ("cycad", 130, 420, False)],
        "grazers": [("threehorn", 340, 230, True), ("threehorn", 190, 60, True), ("crested", 360, 1230, False), ("treefern", 190, 1640, True), ("cycad", 140, 760, False)],
        "volcano": [("longneck", 400, 180, True), ("treefern", 180, 1570, False), ("cycad", 150, 1730, True), ("flyer", 110, 640, False)],
    }
    for name, cast in casts.items():
        top = 190 if name == "volcano" else 285
        back = resize(src[top : top + 160][:, :: -1 if name == "grazers" else 1], w, h)
        fade = np.clip(np.linspace(0, 1.7, h), 0, 1)[:, None] ** 1.3
        light = 1 - (1 - np.clip(back**0.7, 0, 1)) * 0.62 * fade
        layer = (light.copy(), np.ones((h, w)))
        for who, size, x, flip in cast:
            feet = 130 if who == "flyer" else 292
            put(layer, figure(who, size, flip, 50 if who == "flyer" else 0), x, feet, 0.05, 0.6, 0 if who == "flyer" else 0.15, 0.62)
        save(name, layer[0], PALE)
        if name == "herd":
            save("herd-night", layer[0], DUSK)


if __name__ == "__main__":
    landscape()
    strips()
