"""Compose the SNS card using the unchanged TOP illustration.

Requires the installed sharp package, Pillow and Noto CJK fonts. Run from any directory:
python scripts/generate-og-image.py
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parent.parent
svg = root / "public/workshop-desk.svg"
output = root / "public/og-image.png"
fonts = Path("/usr/share/fonts/opentype/noto")
ink = "#3d2a30"
accent = "#813f4c"
paper = "#fbf7f0"

with TemporaryDirectory() as td:
    raster = Path(td) / "desk.png"
    run(["node", "--input-type=module", "-e",
         "import sharp from 'sharp'; await sharp(process.argv[1]).resize({width:548}).png().toFile(process.argv[2]);",
         str(svg), str(raster)], cwd=root, check=True)
    desk = Image.open(raster).convert("RGBA")
    card = Image.new("RGBA", (1200, 630), paper)
    draw = ImageDraw.Draw(card)
    draw.rectangle((0, 0, 1200, 12), fill=accent)
    draw.line((58, 82, 1142, 82), fill="#ded0c3", width=2)
    draw.line((58, 548, 1142, 548), fill="#ded0c3", width=2)
    serif = ImageFont.truetype(str(fonts / "NotoSerifCJK-Bold.ttc"), 65, index=0)
    sans = ImageFont.truetype(str(fonts / "NotoSansCJK-Bold.ttc"), 34, index=0)
    small = ImageFont.truetype(str(fonts / "NotoSansCJK-Regular.ttc"), 23, index=0)
    draw.text((58, 34), "GPT小説執筆ライン ポータル", font=sans, fill=accent, anchor="lt")
    for y, line in ((151, "人間の熱量を、"), (241, "公開できる"), (331, "小説へ。")):
        draw.text((58, y), line, font=serif, fill=ink, anchor="lt")
    draw.text((60, 454), "設計・執筆・修正・移管", font=small, fill="#66534e", anchor="lt")
    card.alpha_composite(desk, (594, 54 + (494 - desk.height)//2))
    # Restore the header and footer rules on top of the transparent corners.
    draw.line((58, 82, 545, 82), fill="#ded0c3", width=2)
    draw.text((58, 574), "GPT NOVEL LINE  /  THE WRITING WORKSHOP", font=small, fill="#735b52", anchor="lt")
    card.convert("RGB").save(output, optimize=True)
