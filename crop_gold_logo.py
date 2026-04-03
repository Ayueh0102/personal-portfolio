from PIL import Image, ImageDraw

img = Image.open('assets/images/logo.png').convert("RGBA")
bbox = img.getbbox()
if bbox:
    img = img.crop(bbox)

w, h = img.size
gold_grad = Image.new("RGBA", (w, h))
draw = ImageDraw.Draw(gold_grad)
for y in range(h):
    ratio = y / float(max(1, h-1))
    if ratio < 0.5:
        # FDE3A7 to C99839
        t = ratio * 2
        r = int(253 - (253-201)*t)
        g = int(227 - (227-152)*t)
        b = int(167 - (167-57)*t)
    else:
        # C99839 to FBE8B4
        t = (ratio - 0.5) * 2
        r = int(201 + (251-201)*t)
        g = int(152 + (232-152)*t)
        b = int(57 + (180-57)*t)
    draw.line([(0, y), (w, y)], fill=(r, g, b, 255))

alpha = img.split()[3]
result = Image.composite(gold_grad, Image.new("RGBA", (w, h), (0,0,0,0)), alpha)
result.save('assets/images/logo_gold.png')
print("logo cropped and gold filtered")
