import os
import re

svg_logo_html = """
    <a class="flex items-center gap-3 hover:opacity-80 transition-opacity" href="/">
<svg alt="PeakMind Logo" class="h-9 w-auto drop-shadow-lg" viewBox="46 0 186 166" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffe6a0"/>
      <stop offset="30%" stop-color="#d39239"/>
      <stop offset="35%" stop-color="#ffffff"/>
      <stop offset="42%" stop-color="#ab6b1d"/>
      <stop offset="70%" stop-color="#eebb6a"/>
      <stop offset="100%" stop-color="#5a330a"/>
    </linearGradient>
    <filter id="metalBevel" filterUnits="objectBoundingBox" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blurLight"/>
      <feOffset dx="-1.5" dy="-1.5" result="offsetLight"/>
      <feComposite in="SourceAlpha" in2="offsetLight" operator="out" result="bevelLightCore"/>
      <feColorMatrix in="bevelLightCore" type="matrix" values="0 0 0 0 1  0 0 0 0 0.95  0 0 0 0 0.8  0 0 0 0.9 0" result="bevelLight"/>
      <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blurDark"/>
      <feOffset dx="2" dy="2" result="offsetDark"/>
      <feComposite in="SourceAlpha" in2="offsetDark" operator="out" result="bevelDarkCore"/>
      <feColorMatrix in="bevelDarkCore" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0  0 0 0 0.85 0" result="bevelDark"/>
      <feMerge>
        <feMergeNode in="SourceGraphic"/>
        <feMergeNode in="bevelLight"/>
        <feMergeNode in="bevelDark"/>
      </feMerge>
    </filter>
  </defs>
  <g fill="url(#goldGrad)" filter="url(#metalBevel)">
    <path d="M133.21,27.7l25.67,43.24-51.93,83.52s-4.44,10.56-21.82,10.56-38.8-.1-38.8-.1L133.21,27.7Z"/>
    <path d="M115.15,163.44s48.96-78.88,50.35-82.82l48.67,82.23s9.3-.4,13.23-7.7c3.93-7.3,1.18-13.13,0-15.01-1.19-1.88-69.6-115.5-69.6-115.5,0,0-.91-1.51.44-2.22,1.36-.72,1.98.37,2.39,1.06.42.69,68.95,116.49,68.95,116.49,0,0,6.61,14.22-5.92,22.11-12.54,7.9-25.96-1.78-25.96-1.78,0,0-14.31-7.21-22.51-14.61-8.19-7.4-14.31-13.33-23-12.24-8.69,1.09-25.96,20.04-37.04,29.98Z"/>
    <path d="M205.98,68.8c4.31,0,7.8,3.49,7.8,7.8s-3.49,7.8-7.8,7.8-7.8-3.49-7.8-7.8,3.49-7.8,7.8-7.8Z"/>
    <path d="M148.43,0c3.6,0,6.52,2.92,6.52,6.52s-2.92,6.52-6.52,6.52-6.52-2.92-6.52-6.52,2.92-6.52,6.52-6.52Z"/>
  </g>
</svg>
<span class="font-headline font-bold text-xl tracking-wide text-primary drop-shadow-sm" style="letter-spacing: 0.1em;">PeakMind</span>
</a>"""

def sync_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Regex to find the <a href="/"> ... </a> containing the logo in the nav
    # The nav wrapper in the other files looks like:
    # <nav class="...">
    #   <a href="/" class="...">
    #     ...
    #   </a>
    #   <div class="hidden md:flex items-center gap-8">
    
    pattern = re.compile(r'(<nav[^>]*>)\s*<a href="/" class="flex items-center gap-2 group cursor-pointer">.*?</a>(\s*<div class="hidden md:flex)', re.DOTALL)
    
    new_content = pattern.sub(r'\1\n' + svg_logo_html.replace('\\', '\\\\') + r'\2', content)
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Updated {filepath}")
    else:
        print(f"No changes matched in {filepath}")

for file in ['services.html', 'portfolio.html', 'about.html']:
    sync_file(file)

