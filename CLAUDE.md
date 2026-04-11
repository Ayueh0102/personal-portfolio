# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Single-file static personal portfolio website for Chun-Ting Yueh (AI Native Engineer). Zero build dependencies — everything lives in `index.html` + `photo.jpg`.

## Dev Server

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/index.html`.

No build step, no package manager, no compilation required.

## Architecture

**Single file:** `index.html` (~1,100 lines)

- Lines 1–12: `<head>` meta/fonts
- Lines 13–644: `<style>` — all CSS, organized with `/* === SECTION === */` comments
- Lines 645–1000: `<body>` — HTML content sections (`<!-- HERO -->`, `<!-- EXPERIENCE -->`, `<!-- PROJECTS -->`, `<!-- PUBLICATIONS -->`, `<!-- EDUCATION -->`, `<!-- CERTIFICATIONS -->`, `<!-- SKILLS -->`)
- Lines 1001–1056: `<script>` — `setLang()`, `toggleTheme()`, Intersection Observer scroll-reveal

## Key Conventions

### Bilingual Content
Every user-facing string has two siblings with `data-lang` attributes:
```html
<span data-lang="en">Software Engineer</span>
<span data-lang="zh">軟體工程師</span>
```
CSS hides the inactive language via `body.zh [data-lang="en"] { display: none }`. Never write content without both language variants.

### Theming
All colors are CSS custom properties on `:root`. Dark/light mode toggles by adding `dark-theme` / `light-theme` class to `<body>`. Use existing variables (`--bg`, `--black`, `--accent`, `--link`, etc.) — do not hardcode colors.

### Scroll Reveal
New sections/cards should get the `reveal` class; the Intersection Observer in `<script>` handles the animation automatically.

### Typography
- Body: Inter + Noto Sans TC
- Chinese headings/names: Source Serif 4 + Noto Serif TC
- Chinese body: `text-align: justify`, `line-height: 1.85`, `letter-spacing: 0.03em`

## Deployment

Push to GitHub → GitHub Pages auto-deploys. Only `index.html` and `photo.jpg` are needed.
