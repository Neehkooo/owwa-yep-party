"""Cut the white page out of the Bagong Pilipinas logo.

Reads  public/logos/bagong-pilipinas.webp
Writes public/logos/bagong-pilipinas.png  (transparent, trimmed)

Run:  py -3 tools/make-logo-transparent.py
"""

from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "public" / "logos" / "bagong-pilipinas.webp"
OUT = ROOT / "public" / "logos" / "bagong-pilipinas.png"

# a colour that never appears in the logo, used to mark the outside
MARK = (0, 255, 0, 255)


def main() -> None:
    im = Image.open(SRC).convert("RGBA")
    w, h = im.size

    # grow the canvas by one clear pixel so the fill always starts outside the art
    pad = Image.new("RGBA", (w + 2, h + 2), (255, 255, 255, 255))
    pad.paste(im, (1, 1))
    im = pad
    w, h = im.size

    ImageDraw.floodfill(im, (0, 0), MARK, thresh=32)

    px = im.load()
    for y in range(h):
        for x in range(w):
            if px[x, y] == MARK:
                px[x, y] = (0, 0, 0, 0)

    box = im.getbbox()
    if box:
        im = im.crop(box)
    im.save(OUT, "PNG", optimize=True)
    print(f"wrote {OUT.relative_to(ROOT)}  {im.size[0]}x{im.size[1]}")


if __name__ == "__main__":
    main()
