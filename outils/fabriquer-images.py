"""Fabrique l'icône masquable et les images de démarrage de l'iPhone et de l'iPad (python3, Pillow).

iOS affiche une page blanche au lancement s'il ne trouve pas une image à la taille exacte de l'écran.
Le script écrit aussi les lignes <link> dans index.html.
"""
import pathlib, re
from PIL import Image

RACINE = pathlib.Path(__file__).resolve().parent.parent
FOND = (42, 22, 64)  # le même que .lancement dans style.css
# largeur, hauteur (en points) et densité
IPHONES = [(320, 568, 2), (375, 667, 2), (414, 896, 2), (375, 812, 3), (414, 736, 3), (414, 896, 3), (390, 844, 3), (393, 852, 3), (402, 874, 3), (420, 912, 3), (428, 926, 3), (430, 932, 3), (440, 956, 3)]
IPADS = [(744, 1133, 2), (768, 1024, 2), (810, 1080, 2), (820, 1180, 2), (834, 1112, 2), (834, 1194, 2), (834, 1210, 2), (1024, 1366, 2), (1032, 1376, 2)]

leopard = Image.open(RACINE / "mascotte/bonjour.webp").convert("RGBA")
leopard = leopard.crop(leopard.getbbox())
sortie = RACINE / "lancement"
sortie.mkdir(exist_ok=True)
liens = []
for l, h, d in IPHONES + IPADS:
    for sens in ("portrait", "landscape") if l >= 700 else ("portrait",):
        w, y = (l, h) if sens == "portrait" else (h, l)
        image = Image.new("RGB", (w * d, y * d), FOND)
        cote = 153 * d  # 9rem
        dessin = leopard.resize((cote, round(cote * leopard.height / leopard.width)), Image.LANCZOS)
        image.paste(dessin, ((w * d - cote) // 2, (y * d - dessin.height) // 2 - 28 * d), dessin)
        nom = f"{w * d}x{y * d}.png"
        image.quantize(64).save(sortie / nom, optimize=True)
        liens.append(f'  <link rel="apple-touch-startup-image" href="lancement/{nom}" media="(device-width: {l}px) and (device-height: {h}px) and (-webkit-device-pixel-ratio: {d}) and (orientation: {sens})">')

# Icône masquable : Android peut rogner jusqu'à 20 % du bord, donc le dessin est réduit et reste posé en bas.
icone = Image.open(RACINE / "icone-512.png").convert("RGB")
masque = Image.new("RGB", (512, 512), icone.getpixel((3, 3)))
petit = icone.resize((410, 410), Image.LANCZOS)
masque.paste(petit, (51, 102))
masque.save(RACINE / "icone-masquable.png", optimize=True)

page = (RACINE / "index.html").read_text()
page = re.sub(r"  <!-- lancement -->.*?  <!-- /lancement -->\n", "  <!-- lancement -->\n" + "\n".join(liens) + "\n  <!-- /lancement -->\n", page, flags=re.S)
(RACINE / "index.html").write_text(page)
print(len(liens), "images")
