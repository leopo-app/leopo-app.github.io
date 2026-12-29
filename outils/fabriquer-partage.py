"""Fabrique partage.png, l'aperçu montré quand on partage le lien de l'app (python3, Pillow, macOS pour la police)."""
import pathlib
from PIL import Image, ImageDraw, ImageFont

RACINE = pathlib.Path(__file__).resolve().parent.parent
POLICE = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
icone = Image.open(RACINE / "icone-512.png").convert("RGB")
image = Image.new("RGB", (1200, 630), icone.getpixel((3, 3)))
image.paste(icone.resize((590, 590), Image.LANCZOS), (610, 40))
d = ImageDraw.Draw(image)
d.text((70, 120), "Leopo", font=ImageFont.truetype(POLICE, 150), fill=(74, 28, 122))
d.multiline_text((76, 320), "Languages, chess,\nmath and music.\nFree and open source.", font=ImageFont.truetype(POLICE, 46), fill=(42, 22, 64), spacing=16)
image.save(RACINE / "partage.png", optimize=True)
