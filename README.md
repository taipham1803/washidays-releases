# Washi Days site

Static landing site for Washi Days (vanilla HTML/CSS/JS, no build step), for GitHub Pages:
https://taipham1803.github.io/washidays-releases/

## Files
- `index.html` landing page · `privacy.html` · `support.html` · `terms.html`
- `assets/style.css` shared styles · `assets/main.js` scroll reveal + tear-off pad demo (with optional paper sound)
- `assets/icon-180.png`, `assets/icon-512.png` icons
- `.nojekyll`

## To add (the layout works without them)
- `assets/hero.mp4` hero video (portrait, about 9:19.5, muted, loops; keep it under ~3 MB, H.264) and `assets/hero-poster.jpg` poster
- `assets/shot-iphone-1.png`, `assets/shot-ipad-1.png` screenshots
- `assets/og.png` (1200x630) social preview
- App Store link: replace `href="#app-store"` (2 places in `index.html`, marked TODO) with `https://apps.apple.com/app/id<APP_ID>`

## Update the video
Replace `assets/hero.mp4` (and the poster, the first frame works well), commit, push. Pages redeploys in a minute.

## Deploy
Push to GitHub, Settings > Pages > deploy from the main branch root.
