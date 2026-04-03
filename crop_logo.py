import os
from PIL import Image

images = ['598607cd4b4a7879972d95f08419ab88.jpg', 'C1C984C0-BD45-4C50-9ADF-69BAF4410979.jpeg']
os.makedirs('assets/images', exist_ok=True)

for fname in images:
    if os.path.exists(fname):
        img = Image.open(fname)
        w, h = img.size
        print(f"{fname} size: {w}x{h}")
        # Crop the bottom 30% to remove PeakMind text
        crop_h = int(h * 0.65)
        # However, to keep it centered and looking like a clean app icon, we also crop the sides and top
        # Let's crop a square around the 'A'
        # The 'A' logo is in the top-center.
        cropped = img.crop((0, 0, w, crop_h))
        # Remove white space
        bbox = cropped.getbbox()
        if bbox:
            cropped = cropped.crop(bbox)
        
        # Save as transparent png? No, it's jpg so it has a white background.
        # We can try to make white transparent
        cropped = cropped.convert("RGBA")
        data = cropped.getdata()
        new_data = []
        for item in data:
            # Change all white (also shades of whites)
            if item[0] > 240 and item[1] > 240 and item[2] > 240:
                new_data.append((255, 255, 255, 0))
            else:
                new_data.append(item)
        cropped.putdata(new_data)
        
        out_name = f'assets/images/logo_icon_{fname.split(".")[0]}.png'
        cropped.save(out_name)
        print(f"Saved {out_name}")

