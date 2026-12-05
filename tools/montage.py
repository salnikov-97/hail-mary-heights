# usage: python3 tools/montage.py out.png img1 img2 ... (scales each to height 700, side by side)
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
H = int(__import__('os').environ.get('MH', '700'))
ims = [Image.open(f).convert('RGB') for f in files]
ims = [i.resize((int(i.width * H / i.height), H)) for i in ims]
W = sum(i.width for i in ims) + 8 * (len(ims) - 1)
m = Image.new('RGB', (W, H), (30, 20, 40)); x = 0
for i in ims: m.paste(i, (x, 0)); x += i.width + 8
m.save(out)
