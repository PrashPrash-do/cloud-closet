# Drape

Photograph your clothes, type a vibe, get an outfit from what you own, and see it on a 3D avatar with your own face.

Drape is a website and an installable phone app (PWA). It runs fully in the browser. Photos never leave the device.

## What it does

- **3D avatar from your photo.** Add a front selfie. Drape finds 468 points on your face (MediaPipe Face Mesh), wraps your photo around a 3D head, and picks up your skin tone and hair color. Drag to turn it around, or tap Face for a close-up.
- **Closet from photos.** Upload clothes photos. Drape removes the background, picks the color, and you tag type and vibe.
- **Closet from orders.** Paste the text of an order or confirmation email (Myntra, Amazon, H&M, Ajio, Flipkart), or upload a screenshot (read on-device with Tesseract OCR). Drape finds the clothes, types and colors. Imported pieces show a dashed outline until you add a real photo.
- **Vibe suggestions.** Type "chill college day" or "date night in black". Drape builds outfits from vibe tags, color harmony and what you wore recently.
- **Pack for a trip.** Give a place, dates, weather and plans ("Wed dinner, 2 workouts"). Drape plans an outfit per day, reusing pieces so you pack less, and builds a tick-off packing list. Trips are saved on the device.
- **Catalog view.** The closet is grouped by type with counts, like a studio lookbook.
- **Free realistic try-on.** Download your body photo and a garment photo, then use the free CatVTON try-on on Hugging Face.

## Photos to take for the avatar

| Photo | Needed | Used for |
|---|---|---|
| Front, face | Yes | Builds the 3D face |
| Left and right, 45 degrees | No | Cross-checks skin and hair color |
| Full body | No | Free AI try-on download |

Tips: daylight facing a window, plain background, camera at eye level an arm's length away, no filters, glasses off, hair off the forehead, relaxed face with mouth closed.

## Use it on your phone

Open the site in Chrome (Android) or Safari (iPhone), then choose **Add to Home Screen** (or **Install app**).

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No build step. The libraries are bundled in `vendor/`.

## Free tools used

| Tool | Used for | License |
|---|---|---|
| [three.js](https://threejs.org) | 3D avatar | MIT |
| [MediaPipe Face Mesh](https://github.com/google-ai-edge/mediapipe) | Face landmarks, on-device | Apache 2.0 |
| [Tesseract.js](https://github.com/naptha/tesseract.js) | Reading order screenshots, on-device | Apache 2.0 |
| [CatVTON on Hugging Face](https://huggingface.co/zhengchong/CatVTON) | Optional realistic try-on (external) | CC BY-NC-SA 4.0, non-commercial |

## Prior art

- Face mesh to 3D mask in three.js: [Codrops, Building a Real-Time 3D Face Mask with MediaPipe](https://tympanus.net/codrops/2026/09/06/building-a-real-time-3d-face-mask-with-mediapipe-threlte-and-three-js/)
- Selfie-to-avatar services: [Avatar SDK, avatar platforms in 2026](https://avatarsdk.com/blog/2026/08/31/avatar-platforms-2026-whos-alive-whos-gone/). Ready Player Me shut down in January 2026, and the remaining services are paid.
- Wardrobe apps: [Whering, best wardrobe apps](https://whering.co.uk/best-wardrobe-apps-2025). They import from photos, store links and browser extensions. None of them offer a 3D avatar.

## Limits

- The face comes from one front photo. The sides and back of the head are stylized, and hair is a simple shape in the color found in your photo.
- Clothes are your photos placed on the body. They show color and fit, not how fabric drapes.
- Shopping apps do not share orders with other apps, so orders are imported from text or screenshots. Item photos cannot be fetched automatically.
- Data is stored in the browser (IndexedDB). Clearing site data deletes the closet and your face data.

## Roadmap

- Use the left and right photos to texture the sides of the head
- Call a hosted try-on model directly instead of the download step
- Browser extension to import orders with item photos from Myntra and Amazon
- Weather-aware suggestions and cloud sync

## License

MIT. Bundled libraries keep their own licenses (see `vendor/`).
