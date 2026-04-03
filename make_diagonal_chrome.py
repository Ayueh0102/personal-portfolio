import sys
from PIL import Image, ImageDraw

# Input is the user's latest uploaded file
input_path = '/Users/Ayueh/.gemini/antigravity/brain/70466ce2-bf0d-4cfa-8d1a-aa0afbcd3f20/media__1775179804974.png'
logo = Image.open(input_path).convert("RGBA")

# Strict crop to bounding box
bbox = logo.getbbox()
if bbox: logo = logo.crop(bbox)
w, h = logo.size

gold_grad = Image.new("RGBA", (w, h))
draw = ImageDraw.Draw(gold_grad)

for x in range(w):
    for y in range(h):
        # 45-degree angle mapping
        # We want the highlight to slice diagonally
        v = (x + y) / float(max(1, w + h - 2))
        
        # We can map v [0, 1] to our metallic colors
        if v < 0.40:
            # Top half: dark environment
            t = v / 0.40
            r = int(55 * (1-t) + 15 * t)
            g = int(45 * (1-t) + 10 * t)
            b = int(35 * (1-t) + 10 * t)
        elif v < 0.45:
            # The sharp bright core of the horizon reflection
            t = (v - 0.40) / 0.05
            r = int(15*(1-t) + 255*t)
            g = int(10*(1-t) + 255*t)
            b = int(10*(1-t) + 240*t)
        elif v < 0.6:
            # Fading glow of the horizon down into the gold surface
            t = (v - 0.45) / 0.15
            r = int(255 * (1-t) + 220 * t)
            g = int(255 * (1-t) + 160 * t)
            b = int(240 * (1-t) + 60 * t)
        else:
            # The base warm gold reflecting the floor
            t = (v - 0.6) / 0.40
            r = int(220 * (1-t) + 100 * t)
            g = int(160 * (1-t) + 70 * t)
            b = int(60 * (1-t) + 20 * t)
            
        draw.point((x, y), fill=(r, g, b, 255))

# Use the alpha channel to mask
alpha = logo.split()[3]
result = Image.composite(gold_grad, Image.new("RGBA", (w, h), (0,0,0,0)), alpha)

output_path = '/Users/Ayueh/PeakMind/assets/images/logo_gold.png'
result.save(output_path)
print("Diagonal 45-degree mirror gold applied!")
