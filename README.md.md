# ImageCraft

**Exact pixels & KB, 100% local.**

ImageCraft is a lightweight, zero-dependency, client-side web app for resizing and compressing images to strict portal requirements (exact pixel dimensions and min/max KB file size limits). Everything runs directly in the browser using the HTML5 Canvas API—your images never leave your device.

## Features

- **100% Client-Side & Private:** No backend, no uploads, no tracking. Ideal for signatures, passport photos, and ID documents.
- **Exact Dimensions & Fit Modes:** Supports `Pad` (white border for signatures/docs), `Crop` (center-crop for photos), and `Stretch`.
- **Target KB Range (Min & Max):** Uses binary-search compression to stay under `Max KB` at the highest possible quality, and injects spec-compliant JPEG `COM` segments when a small image drops below `Min KB`.
- **Signature Background Whitening:** Optional contrast boost and background cleanup for phone photos of signatures on paper.
- **Presets + Custom Mode:** One-click presets for common form specs (Signature, Passport, PAN, ID/Doc) plus full manual control.
- **Multiple Formats:** Export as `JPG`, `PNG`, or `WebP`.

## Project Structure

```text
imagecraft/
├── index.html          # Main UI markup
├── styles.css          # Styling (no inline CSS)
├── assets/
│   └── favicon.svg     # App icon
├── js/
│   ├── app.js          # UI state, DOM bindings, and events
│   ├── processor.js    # Canvas resize, whitening, and JPEG padding engine
│   └── presets.js      # Common portal presets
├── .gitignore
└── README.md
```

## Running Locally

Because ImageCraft uses native ES modules (`type="module"`), serve the folder with any static HTTP server rather than opening `index.html` directly via `file://`.

```bash
# Using Python 3
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## Deployment

ImageCraft is a static site and can be deployed directly to **GitHub Pages**, **Vercel**, or **Netlify** with zero build steps.

## License

MIT