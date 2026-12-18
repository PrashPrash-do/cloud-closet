# Drape

Photograph your clothes, type a vibe, and get an outfit from what you already own. Preview it on an avatar you shape to look like you.

Drape is a website and an installable phone app (PWA). It runs fully in the browser. Your photos stay on your device.

## What it does

- **Closet**: upload photos of your clothes. Drape removes the background, picks up the color and lets you tag type and vibe.
- **Suggest**: type a mood, a place or a plan ("chill college day", "office meeting", "cold rainy day", "date night in black"). Drape builds outfits from your closet using vibe tags, color harmony and what you wore recently.
- **Avatar**: choose skin tone, hair and build, then put any piece from your closet on it.

## Use it on your phone

Open the site in Chrome (Android) or Safari (iPhone), then choose **Add to Home Screen** (or **Install app**). It opens full screen like a normal app and works offline.

## Run locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

No build step and no dependencies.

## Limits

- The avatar shows your photos flat on a mannequin. It does not simulate how fabric drapes.
- Background removal works best on a plain floor, bed or wall. You can turn it off per item.
- Data is stored in the browser (IndexedDB). Clearing site data deletes your closet.

## Ideas for next

- Realistic try-on with an AI virtual try-on model
- Weather-aware suggestions
- Cloud sync across devices
- Backup and restore as a file

## License

MIT
