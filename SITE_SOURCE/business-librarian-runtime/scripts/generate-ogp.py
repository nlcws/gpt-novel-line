"""Regenerate the social image with the original inline hero SVG unchanged in shape/content.

Requires Pillow, Inkscape and Noto Sans CJK JP fonts. Run from any directory.
"""
from pathlib import Path
import re
import subprocess
import tempfile
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
page = (root / "app/page.tsx").read_text(encoding="utf-8")
svg = re.search(r'<figure className="hero-figure">\s*(<svg[\s\S]*?</svg>)', page).group(1)
svg = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')
for jsx, svg_attr in {
    "strokeWidth": "stroke-width", "strokeLinecap": "stroke-linecap",
    "strokeLinejoin": "stroke-linejoin", "fillOpacity": "fill-opacity",
    "fontSize": "font-size", "fontWeight": "font-weight", "textAnchor": "text-anchor",
}.items():
    svg = svg.replace(jsx + "=", svg_attr + "=")
font_file = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
def font(size):
    return ImageFont.truetype(font_file, size, index=0)

img = Image.new("RGB", (1200, 630), "#fcfaf4")
d = ImageDraw.Draw(img)
d.rectangle((0, 0, 1200, 12), fill="#304a3e")
d.rectangle((0, 618, 1200, 630), fill="#9d422f")
d.rounded_rectangle((616, 85, 1152, 545), radius=24, fill="#fffefb", outline="#dbd7c9", width=2)
with tempfile.TemporaryDirectory() as td:
    source = Path(td) / "hero.svg"
    raster = Path(td) / "hero.png"
    source.write_text(svg, encoding="utf-8")
    subprocess.run(["inkscape", str(source), "--export-width=512",
                    "--export-type=png", f"--export-filename={raster}"], check=True)
    art = Image.open(raster).convert("RGBA")
    img.paste(art, (628, 116), art)

d.ellipse((56, 88, 70, 102), fill="#9d422f")
d.text((84, 76), "チームの情報整理", font=font(25), fill="#9d422f")
d.text((56, 135), "司書さん", font=font(68), fill="#263731")
d.text((337, 167), "/ BL90", font=font(36), fill="#3f6050")
d.line((56, 245, 563, 245), fill="#dbd7c9", width=2)
d.text((56, 276), "必要な情報を、", font=font(60), fill="#75301e")
d.text((56, 364), "使える形に。", font=font(60), fill="#75301e")
d.text((56, 505), "BUSINESS LIBRARIAN RUNTIME", font=font(23), fill="#3f6050")
img.save(root / "public/ogp.png", optimize=True)
