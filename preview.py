from PIL import Image, ImageDraw, ImageFont
import os

codes = ['HK','MO','TW','JP','KR','SG','RU','GB','FR','US','CA','AU','CN','DE','IT','ES','NL','CH','SE','TR','AE','IN','TH','VN','MY','ID','PH','NZ','BR','MX','ZA','EG','PL','UA','GR','IL','SA','AR','CL','PE','NO','FI','DK','IE','PT','AT','BE','CZ','HU','RO']
cols, cell, pad, label_h = 8, 150, 18, 34
rows = (len(codes) + cols - 1) // cols
img = Image.new('RGB', (cols * cell + pad * 2, rows * (cell + label_h) + pad * 2), (13, 16, 32))
d = ImageDraw.Draw(img)
font = None
for path in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
             '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']:
    if os.path.exists(path):
        font = ImageFont.truetype(path, 24)
        break
if font is None:
    font = ImageFont.load_default()
for i, code in enumerate(codes):
    x = pad + (i % cols) * cell
    y = pad + (i // cols) * (cell + label_h)
    d.rounded_rectangle([x+6, y+6, x+cell-6, y+cell-6], radius=34, fill=(31, 34, 52))
    icon = Image.open(f'flags/{code}.png').convert('RGBA').resize((cell-44, cell-44), Image.LANCZOS)
    img.paste(icon, (x+22, y+22), icon)
    d.text((x+cell//2, y+cell+4), code, font=font, fill=(220, 224, 240), anchor='ma')
img.save('preview.png')
print('preview', img.size)
