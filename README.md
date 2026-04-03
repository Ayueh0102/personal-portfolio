# 丘山科技有限公司 | PeakMind Tech Co., Ltd.

AI 智慧製造解決方案 — 為台灣製造業量身打造。

## Live Sites

| Domain | Language |
|---|---|
| [www.peakmind.com.tw](https://www.peakmind.com.tw) | 繁體中文 |
| [www.peakmind.tw](https://www.peakmind.tw) | 繁體中文 |
| [www.peakmind.tech](https://www.peakmind.tech) | English (auto-redirect) |

## Tech Stack

- **Frontend**: HTML / Tailwind CSS v3 / Vanilla JS
- **3D**: Three.js (mountain terrain hero)
- **Build**: Vite
- **Hosting**: Cloudflare Pages (auto-deploy on push)
- **Form**: FormSubmit.co → peakmind0@peakmind.com.tw
- **Analytics**: Google Analytics 4
- **SEO**: sitemap.xml / robots.txt / Open Graph

## Project Structure

```
PeakMind/
├── index.html / index-en.html          # Home
├── services.html / services-en.html    # Services
├── portfolio.html / portfolio-en.html  # Portfolio
├── about.html / about-en.html          # About + Contact form
├── public/
│   ├── assets/images/                  # All site images (16 + 3 team SVGs)
│   ├── _headers                        # Cloudflare security headers + cache
│   ├── _redirects                      # /en/* shorthand routes
│   ├── sitemap.xml
│   └── robots.txt
├── assets/brand/                       # Logo source files (.ai, .svg)
├── src/
│   ├── main.css                        # Tailwind entry
│   └── three-scene.js                  # 3D mountain terrain
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

## Development

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # Output → dist/
npm run preview    # Preview production build
```

## Deployment

Push to `main` → Cloudflare Pages auto-builds and deploys.

- Build command: `npm run build`
- Output directory: `dist`

## Domain Routing

- `peakmind.com.tw` / `peakmind.tw` → Chinese version
- `peakmind.tech` → Auto-redirect to English version
- EN/中 toggle available on all pages

## Design System

- **Colors**: Navy `#2c3e54` / Gold `#e9c176`
- **Logo**: SVG with navyGrad + brightGold + paperGrain + logoGlow filters
- **Fonts**: Manrope (headlines) / Noto Sans TC (body)
- **Favicon**: 「岳」(contains both 丘 and 山)
