# Drape

Photograph your clothes, type a vibe, get an outfit from what you own, and plan what to pack for a trip.

Drape is a website and an installable phone app (PWA). It runs fully in the browser. Photos never leave the device.

## What it does

- **Closet from photos.** Upload clothes photos. Drape removes the background, picks the color, and you tag type and vibe.
- **The rail.** Your clothes hang on a rail, grouped by type, and shoes and accessories sit on a shelf. Brush along the rail and they sway. Tap a piece to take it down, or switch to the 3D rack or a plain grid.
- **Style this piece.** Build outfits around one thing you want to wear, and swap any other piece you do not like.
- **Personal logins.** People who share a phone or computer each get their own closet. The login is kept on that device only. It is not a server account and it does not encrypt the saved data.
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

No build step. The only bundled library is Tesseract.js, in `vendor/tesseract`. The fonts are served from `fonts/`.

## Free tools used

| Tool | Used for | License |
|---|---|---|
| [Tesseract.js](https://github.com/naptha/tesseract.js) | Reading order screenshots, on-device | Apache 2.0 |
| [Inter](https://github.com/rsms/inter) | Body text | [SIL OFL 1.1](fonts/OFL-Inter.txt) |
| [Bricolage Grotesque](https://github.com/ateliertriay/bricolage) | Headings | [SIL OFL 1.1](fonts/OFL-Bricolage.txt) |

## Credit

The idea of clothes swaying on a rail comes from the write-up of [ARUVI](https://github.com/alagappan567/aruvi-saree), a saree website. The code here is written from scratch and none of its pictures are used.

## Limits

- Shopping apps do not share orders with other apps, so orders are imported from text or screenshots. Item photos cannot be fetched automatically.
- Everything is stored on the device in the browser (IndexedDB and localStorage), never on a server. Drape asks the browser to keep it permanently. Use Save backup and Restore backup to move a closet to another device. Clearing site data deletes it.
