import sys
from PIL import Image

logo_path = 'assets/images/logo.png'
mat_path = '/Users/Ayueh/.gemini/antigravity/brain/70466ce2-bf0d-4cfa-8d1a-aa0afbcd3f20/media__1775178694515.png'

logo = Image.open(logo_path).convert("RGBA")
bbox = logo.getbbox()
if bbox:
    logo = logo.crop(bbox)
w, h = logo.size

mat = Image.open(mat_path).convert("RGB")
# The user's image is a sphere. The best gradients are right in the center vertically.
mat_w, mat_h = mat.size
center_x = mat_w // 2
# Extract a narrow vertical strip from the center of the image
strip = mat.crop((center_x - 5, 0, center_x + 5, mat_h))

# Because the image also has background and floor, let's extract just the sphere part.
# The sphere is roughly in the middle half of the image.
# We will just roughly crop the middle 50% vertically to get the core mirror reflection.
sphere_h_start = int(mat_h * 0.25)
sphere_h_end = int(mat_h * 0.75)
strip = strip.crop((0, sphere_h_start, 10, sphere_h_end))

# Resize this strip to cover the logo: height matches logo height, width matches logo width
chrome_texture = strip.resize((w, h), Image.Resampling.LANCZOS).convert("RGBA")

# Extract the alpha mask from the logo
alpha = logo.split()[3]

# Create final composited image
final_logo = Image.new("RGBA", (w, h), (0,0,0,0))
final_logo.paste(chrome_texture, (0, 0), alpha)

# Save
final_logo.save('assets/images/logo_gold.png')
print("Chrome gold logo generated from user material!")

