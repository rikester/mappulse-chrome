#!/usr/bin/env python3
"""Generate distinct orange/indigo 16x16, 48x48, and 128x128 PNG icons using stdlib only."""

from __future__ import annotations

import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ICONS_DIR = ROOT / "icons"


def png_chunk(chunk_type: bytes, data: bytes) -> bytes:
    chunk = chunk_type + data
    return struct.pack(">I", len(data)) + chunk + struct.pack(">I", zlib.crc32(chunk) & 0xFFFFFFFF)


def make_icon_png(size: int) -> bytes:
    rows = []
    cx = (size - 1) / 2.0
    cy = (size - 1) / 2.0
    r_outer = size * 0.42
    r_inner = size * 0.22
    r_dot = max(1.2, size * 0.1)

    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            dx = x - cx
            dy = y - cy
            dist = (dx * dx + dy * dy) ** 0.5
            if dist <= r_dot:
                # Bright amber/orange center #f97316
                row.extend((249, 115, 22, 255))
            elif abs(dist - r_inner) <= max(0.8, size * 0.05) or abs(dist - r_outer) <= max(0.8, size * 0.05):
                # Crisp amber ring #fb923c
                row.extend((251, 146, 60, 255))
            else:
                # Deep indigo background #1e1b4b
                row.extend((30, 27, 75, 255))
        rows.append(bytes(row))

    raw = b"".join(rows)
    ihdr = struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)
    idat = zlib.compress(raw, level=9)
    return b"\x89PNG\r\n\x1a\n" + png_chunk(b"IHDR", ihdr) + png_chunk(b"IDAT", idat) + png_chunk(b"IEND", b"")


def main() -> None:
    ICONS_DIR.mkdir(parents=True, exist_ok=True)
    for size in (16, 48, 128):
        out = ICONS_DIR / f"icon-{size}.png"
        out.write_bytes(make_icon_png(size))
        print(f"Created {out} ({size}x{size})")


if __name__ == "__main__":
    main()
