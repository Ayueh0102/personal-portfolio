import sys
from PIL import Image, ImageDraw

input_path = '/Users/Ayueh/.gemini/antigravity/brain/70466ce2-bf0d-4cfa-8d1a-aa0afbcd3f20/media__1775179804974.png'
logo = Image.open(input_path).convert("RGBA")

bbox = logo.getbbox()
if bbox: logo = logo.crop(bbox)
w, h = logo.size

gold_grad = Image.new("RGBA", (w, h))
draw = ImageDraw.Draw(gold_grad)

for x in range(w):
    for y in range(h):
        # 45-degree angle smooth gradient
        v = (x + y) / float(max(1, w + h - 2))
        
        # Soft overall pure gold throughout (No harsh lighting)
        # 251, 224, 150 (Bright champagne gold) at v=0
        # 195, 140, 45 (Deep luxurious gold) at v=1
        
        r = int(251 + (195 - 251) * v)
        g = int(224 + (140 - 224) * v)
        b = int(150 + (45 - 150) * v)
            
        draw.point((x, y), fill=(r, g, b, 255))

alpha = logo.split()[3]
result = Image.composite(gold_grad, Image.new("RGBA", (w, h), (0,0,0,0)), alpha)

output_path = '/Users/Ayueh/PeakMind/assets/images/logo_gold.png'
result.save(output_path)
print("Soft overall pure gold applied!")
