# Drape

Photograph your clothes, type a vibe, get an outfit from what you own, and plan what to pack for a trip.

Drape is a website and an installable phone app (PWA). It runs fully in the browser. Photos never leave the device.

## What it does

- **Closet from photos.** Upload clothes photos. Drape removes the background, picks the color, and you tag type and vibe. The closet is grouped by type with counts, like a studio lookbook.
- **Closet from orders.** Paste the text of an order or confirmation email (Myntra, Amazon, H&M, Ajio, Flipkart), or upload a screenshot (read on-device with Tesseract OCR). Drape finds the clothes, types and colors. Imported pieces show a dashed outline until you add a real photo.
- **Vibe suggestions.** Type "chill college day" or "date night in black". Drape builds outfits from vibe tags, color harmony and what you wore recently.
- **Pack for a trip.** Give a place, dates, weather and plans ("Wed dinner, 2 workouts"). Drape plans an outfit per day, reusing pieces so you pack less, and builds a tick-off packing list. Trips are saved on the device.

## Use it on your phone

Open the site in Chrome (Android) or Safari (iPhone), then choose **Add to Home Screen** (or **Install app**).

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No build step. The only bundled library is Tesseract.js, in `vendor/tesseract`.

## Free tools used

| Tool | Used for | License |
|---|---|---|
| [Tesseract.js](https://github.com/naptha/tesseract.js) | Reading order screenshots, on-device | Apache 2.0 |

## Limits

- Shopping apps do not share orders with other apps, so orders are imported from text or screenshots. Item photos cannot be fetched automatically.
- Everything is stored on the device in the browser (IndexedDB and localStorage), never on a server. Drape asks the browser to keep it permanently. Use Save backup and Restore backup to move a closet to another device. Clearing site data deletes it.
