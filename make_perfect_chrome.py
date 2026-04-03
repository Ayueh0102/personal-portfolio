import sys
from PIL import Image, ImageDraw

logo = Image.open('assets/images/logo.png').convert("RGBA")
bbox = logo.getbbox()
if bbox: logo = logo.crop(bbox)
w, h = logo.size

gold_grad = Image.new("RGBA", (w, h))
draw = ImageDraw.Draw(gold_grad)

for y in range(h):
    ratio = y / float(max(1, h-1))
    
    if ratio < 0.4:
        # Top half: dark environment
        t = ratio / 0.4
        r = int(45 * (1-t) + 10 * t)
        g = int(35 * (1-t) + 5 * t)
        b = int(25 * (1-t) + 5 * t)
    elif ratio < 0.43:
        # The sharp bright core of the horizon reflection
        r, g, b = 255, 255, 230
    elif ratio < 0.6:
        # The fading glow of the horizon down into the gold surface
        t = (ratio - 0.43) / 0.17
        r = int(255 * (1-t) + 200 * t)
        g = int(255 * (1-t) + 150 * t)
        b = int(230 * (1-t) + 50 * t)
    else:
        # The base warm gold reflecting the floor
        t = (ratio - 0.6) / 0.4
        r = int(200 * (1-t) + 90 * t)
        g = int(150 * (1-t) + 60 * t)
        b = int(50 * (1-t) + 15 * t)
        
    draw.line([(0, y), (w, y)], fill=(r, g, b, 255))

alpha = logo.split()[3]
result = Image.composite(gold_grad, Image.new("RGBA", (w, h), (0,0,0,0)), alpha)
result.save('assets/images/logo_gold.png')
print("Perfect mirror gold applied!")
