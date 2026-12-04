# Voice Notes to MP3 for WhatsApp Web

A Chrome extension by Happy Punk Panda. It adds **Download as MP3** to the message menu of every voice note on WhatsApp Web, right under WhatsApp's own **Download**.

## How it works

1. Clicking **Download as MP3** presses WhatsApp's own Download, so WhatsApp fetches and decrypts the voice note as usual.
2. `src/hook.js` catches that one `.ogg` download before it's saved, decodes it with Chrome's built-in Opus decoder and encodes it to MP3 (mono, 32 kHz, 64 kbps) with [lamejs](https://github.com/zhuker/lamejs).
3. Only the `.mp3` is saved, with WhatsApp's file name. If conversion fails, the original `.ogg` is saved instead, so the note is never lost.

The extension asks for no permissions, only runs on `web.whatsapp.com`, makes no network requests and stores nothing.

## Files

- `manifest.json`: Manifest V3, two content scripts and no permissions.
- `src/hook.js`: runs in the page (MAIN world) and does the conversion.
- `src/ui.js`: adds the menu item and the status toast. WhatsApp's labels are translated, so it finds things by `data-testid` and icon name, never by text.
- `_locales/`: English and Spanish strings.
- `docs/`: the privacy policy, served by GitHub Pages.
- `store/`: store graphics (sources in `store/src`), the listing text and the packaging script.
- `vendor/lame.all.js`: lamejs 1.2.1, unminified, LGPL-3.0 (see `vendor/lamejs-LICENSE`).

## Load it for testing

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and pick this folder.
3. Reload WhatsApp Web, open a voice note's menu (the arrow on hover) and choose **Download as MP3**.

## If WhatsApp changes its page

If WhatsApp changes its page, the selectors that usually need updating are:

- `[data-testid="ptt_audio_body"]`: marks a voice note message.
- `[role="menu"] [role="menuitem"]` whose `svg title` is `ic-download`: WhatsApp's own Download item.
- WhatsApp saving through a hidden `<a download="….ogg" href="blob:…">` click.
