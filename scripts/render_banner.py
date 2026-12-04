#!/usr/bin/env python3
"""Renderiza o banner SVG do Drakomanico em GIF para o README do GitHub.

A SVG é a fonte editável. As cinco cenas são extraídas como quadros estáticos,
com transições suaves, sem JavaScript nem APIs externas.
"""
from __future__ import annotations

from io import BytesIO
from pathlib import Path
import xml.etree.ElementTree as ET

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "drakomanico-banner.svg"
TARGET = ROOT / "assets" / "drakomanico-banner.gif"
WIDTH = 960
HEIGHT = 272
SCENES = 5
HOLD_MS = 1800
TRANSITION_MS = 160


def render_scene(index: int) -> Image.Image:
    root = ET.fromstring(SOURCE.read_bytes())
    parent_map = {child: parent for parent in root.iter() for child in parent}

    # A animação por CSS é ignorada intencionalmente ao exportar os quadros.
    for elem in list(root.iter()):
        if elem.tag.endswith("}style") or elem.tag == "style":
            parent_map[elem].remove(elem)

    seen = set()
    for elem in root.iter():
        scene_class = elem.attrib.get("class", "")
        if scene_class.startswith("sc") and scene_class[2:].isdigit():
            scene_id = int(scene_class[2:])
            elem.set("opacity", "1" if scene_id == index else "0")
            seen.add(scene_id)

    if seen != set(range(SCENES)):
        raise ValueError(f"Cenas esperadas: {SCENES}; encontradas: {sorted(seen)}")

    out = cairosvg.svg2png(
        bytestring=ET.tostring(root, encoding="utf-8"),
        output_width=WIDTH,
        output_height=HEIGHT,
    )
    with Image.open(BytesIO(out)) as image:
        return image.convert("RGB")


def main() -> None:
    base = [render_scene(i) for i in range(SCENES)]
    frames: list[Image.Image] = []
    durations: list[int] = []

    for i, current in enumerate(base):
        frames.append(current)
        durations.append(HOLD_MS)
        nxt = base[(i + 1) % SCENES]
        for factor in (0.25, 0.50, 0.75):
            frames.append(Image.blend(current, nxt, factor))
            durations.append(TRANSITION_MS)

    # Uma paleta comum evita tremulação nas transições entre os quadros.
    atlas = Image.new("RGB", (WIDTH, HEIGHT * SCENES))
    for n, frame in enumerate(base):
        atlas.paste(frame, (0, n * HEIGHT))
    palette = atlas.quantize(colors=128, method=Image.Quantize.MEDIANCUT)
    paletted = [
        frame.quantize(palette=palette, dither=Image.Dither.NONE)
        for frame in frames
    ]
    TARGET.parent.mkdir(parents=True, exist_ok=True)
    paletted[0].save(
        TARGET,
        format="GIF",
        save_all=True,
        append_images=paletted[1:],
        duration=durations,
        loop=0,
        optimize=True,
        disposal=2,
    )
    with Image.open(TARGET) as check:
        assert check.is_animated and check.n_frames == len(frames)
    print(f"Banner criado: {TARGET} ({TARGET.stat().st_size:,} bytes, {len(frames)} quadros)")


if __name__ == "__main__":
    main()
