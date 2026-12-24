from PIL import Image
import os

for f in sorted(os.listdir('flags')):
    p = os.path.join('flags', f)
    Image.open(p).convert('RGBA').save(p, format='PNG', optimize=True)
print('optimized', len(os.listdir('flags')), 'icons')
