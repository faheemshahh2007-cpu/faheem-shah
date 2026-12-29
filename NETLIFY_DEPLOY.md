# TERRANEXAS — Netlify Drop Deployment Guide

This storefront is built with pure **HTML5, CSS3, and vanilla JavaScript** with zero backend requirements.

## Folder Structure (Ready for Netlify Drop)
When built (`npm run build`), the `dist/` folder contains a standalone static website:

```
index.html
css/
  style.css
js/
  app.js
images/
  hero-himalaya.jpg
  himalayan-shilajit.jpg
  apricot-kernels.jpg
  origin-harvest.jpg
```

You can drag and drop the `dist/` folder directly onto **Netlify Drop** (`https://app.netlify.com/drop`).

## Before Publishing

1. **Set Your WhatsApp Number**: Open `public/js/app.js` (or `js/app.js` inside `dist/`) and update `whatsappNumber` and `whatsappDisplay` inside `STORE_CONFIG`.
2. **Replace With Your Uploaded Product Photos**: Replace the files inside `public/images/` (or `dist/images/`) keeping the exact filenames:
   - `images/himalayan-shilajit.jpg`
   - `images/apricot-kernels.jpg`
3. **Update Email Address**: Update `email` inside `STORE_CONFIG` in `js/app.js` and the `mailto:` link in `index.html`.
