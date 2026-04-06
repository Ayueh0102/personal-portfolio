# 丘山科技有限公司 | PeakMind Tech Co., Ltd.

為中小企業量身打造的 AI 解決方案 — AI Solutions Purpose-Built for SMEs.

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
- **SEO**: sitemap.xml / robots.txt / Open Graph / Schema.org JSON-LD / `image_src` hint

## Project Structure

```
PeakMind/
├── index.html / index-en.html          # Home
├── services.html / services-en.html    # Services
├── portfolio.html / portfolio-en.html  # Portfolio
├── about.html / about-en.html          # About + Contact form
├── public/
│   ├── favicon.svg                     # App icon (512×512, radial gradient)
│   ├── assets/images/                  # All site images (og-cover, logo, etc.)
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
- **Logo**: SVG with navyGrad + brightGold gradients
- **Favicon**: `public/favicon.svg` — logo mark on 512×512 radial-gradient navy background
- **OG Cover**: `public/assets/images/og-cover.svg` — 1200×630 social share card
- **Fonts**: Manrope (headlines) / Noto Sans TC (body)
