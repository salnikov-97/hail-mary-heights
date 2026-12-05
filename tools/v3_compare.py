# Before/after sheet: v2 vs v3 for town, an NPC, the Nugget and a story scene.
# usage: python3 tools/v3_compare.py <before_dir> <after_dir> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
bd, ad, out = sys.argv[1], sys.argv[2], sys.argv[3]
rows = [('TOWN', 'town_top.png', 'town_top.png'), ('NPC', 'char_terry.png', 'char_terry.png'), ('NUGGET', 'store_nuggets.png', 'store_nuggets.png'), ('STORY', 'story_scene.png', 'story_scene.png')]
H = 560
def load(p):
    im = Image.open(p).convert('RGB'); return im.resize((int(im.width*H/im.height), H))
cols = []
for lab, b, a in rows:
    B, A = load(f'{bd}/{b}'), load(f'{ad}/{a}'); cols.append((lab, B, A))
W = sum(B.width + A.width + 30 for _, B, A in cols) + 20
img = Image.new('RGB', (W, H + 90), (24, 14, 38)); d = ImageDraw.Draw(img)
try: f = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Black.ttf', 26); fs = ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', 18)
except Exception: f = fs = ImageFont.load_default()
x = 10
for lab, B, A in cols:
    d.text((x, 10), lab, font=f, fill=(255, 210, 58)); img.paste(B, (x, 70)); d.text((x + 4, 44), 'v2 (before)', font=fs, fill=(200, 190, 220))
    img.paste(A, (x + B.width + 6, 70)); d.text((x + B.width + 10, 44), 'v3 (after)', font=fs, fill=(120, 255, 150)); x += B.width + A.width + 30
img.save(out); print('saved', out, img.size)
