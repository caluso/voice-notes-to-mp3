# Chrome Web Store listing

Paste these into the Developer Dashboard. Spanish versions are below the English.

## Store listing

**Name:** Voice Notes to MP3 for WhatsApp Web (comes from `_locales`)

**Summary** (132 characters max): from `extDescription` in `_locales`

**Category:** Productivity → Tools

**Language:** English, with Spanish as a second listing language

**Description (EN):**

> Voice notes from WhatsApp download as .ogg files, which Slack, email clients and many players won't play. This extension adds **Download as MP3** to the menu of every voice note on WhatsApp Web, right under WhatsApp's own Download.
>
> • One click: no extra windows and no .ogg file to deal with
> • Converted inside your browser. Nothing is uploaded, ever
> • No account, and no permissions to approve
> • If a note can't be converted, you still get the original file
> • Works with WhatsApp Web in any language
>
> How to use it: hover over a voice note, open its menu (the small arrow) and choose Download as MP3. The MP3 lands in your Downloads folder.
>
> Made by Happy Punk Panda. Not affiliated with WhatsApp or Meta.

**Descripción (ES):**

> Las notas de voz de WhatsApp se descargan como archivos .ogg, que Slack, el correo y muchos reproductores no pueden abrir. Esta extensión agrega **Descargar como MP3** al menú de cada nota de voz en WhatsApp Web, justo debajo de la opción Descargar de WhatsApp.
>
> • Un clic: sin ventanas extra ni archivos .ogg de por medio
> • Se convierte dentro de tu navegador. No se sube nada, nunca
> • Sin cuenta y sin permisos que aprobar
> • Si una nota no se puede convertir, igual recibes el archivo original
> • Funciona con WhatsApp Web en cualquier idioma
>
> Cómo usarla: pasa el cursor sobre una nota de voz, abre su menú (la flechita) y elige Descargar como MP3. El MP3 queda en tu carpeta de Descargas.
>
> Hecho por Happy Punk Panda. Sin relación con WhatsApp ni Meta.

**Graphics** (in `store/out/`):
- Icon: `icons/icon128.png`
- Screenshots (1280×800): `screenshot-1.png`, `screenshot-2.png`
- Small promo tile (440×280): `promo-tile-440x280.png`

## Privacy tab

- **Single purpose:** Converts WhatsApp Web voice notes to MP3 when the user chooses "Download as MP3" in a voice note's menu.
- **Permission justification:** The extension requests no permissions. Its content scripts run only on https://web.whatsapp.com/* to add the menu item and convert the file the user chose to download.
- **Remote code:** No. All code, including the MP3 encoder (lamejs), is bundled.
- **Data usage:** tick nothing. The extension collects no user data.
- **Certifications:** tick all three (no selling, no unrelated use, no creditworthiness use).
- **Privacy policy URL:** https://caluso.github.io/voice-notes-to-mp3/privacy.html (GitHub Pages, served from `docs/` on `main`)
