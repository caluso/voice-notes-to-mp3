/*
 * Runs in WhatsApp Web's own page (the "MAIN" world), next to lamejs.
 *
 * WhatsApp's "Download" for a voice note builds the .ogg as a Blob, makes a
 * blob: URL for it and clicks a hidden <a download="… .ogg">. This script
 * waits for the menu item in ui.js to "arm" it, takes that one click, turns
 * the Blob into an MP3 and saves the MP3 under the same name instead.
 *
 * Nothing leaves the browser: no network requests, no storage.
 */
(() => {
  'use strict';

  const ARM = 'vn2mp3:arm';
  const STATUS = 'vn2mp3:status';
  const ARM_WINDOW_MS = 20000;
  const RATE = 32000;   // WhatsApp voice is narrow-band Opus; 32 kHz loses nothing
  const KBPS = 64;      // mono, MPEG-1 Layer III: plays everywhere

  let armedUntil = 0;
  let watchdog = 0;

  // The last few audio Blobs WhatsApp turned into URLs, so we can read the
  // file even if WhatsApp revokes the URL right after its click.
  const blobs = new Map();
  const origCreate = URL.createObjectURL;
  URL.createObjectURL = function (obj) {
    const url = origCreate.apply(this, arguments);
    if (obj instanceof Blob && /^audio\/|ogg|opus/i.test(obj.type)) {
      blobs.set(url, obj);
      if (blobs.size > 8) blobs.delete(blobs.keys().next().value);
    }
    return url;
  };

  const status = (state) =>
    document.dispatchEvent(new CustomEvent(STATUS, { detail: state }));

  document.addEventListener(ARM, () => {
    armedUntil = Date.now() + ARM_WINDOW_MS;
    clearTimeout(watchdog);
    watchdog = setTimeout(() => {
      if (armedUntil) { armedUntil = 0; status('timeout'); }
    }, ARM_WINDOW_MS);
  });

  const isOurs = (a) =>
    armedUntil > Date.now() &&
    a instanceof HTMLAnchorElement &&
    a.href.startsWith('blob:') &&
    /\.(ogg|oga|opus)$/i.test(a.download || '');

  const origClick = HTMLAnchorElement.prototype.click;
  const origDispatch = EventTarget.prototype.dispatchEvent;

  function save(blob, name) {
    const url = origCreate.call(URL, blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.style.display = 'none';
    document.body.appendChild(a);
    origClick.call(a);
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }

  async function take(a) {
    armedUntil = 0;
    clearTimeout(watchdog);
    const name = a.download;
    const href = a.href;
    let source = blobs.get(href);
    status('working');
    try {
      if (!source) source = await (await fetch(href)).blob();
      const mp3 = await toMp3(source);
      save(mp3, name.replace(/\.(ogg|oga|opus)$/i, '.mp3'));
      status('done');
    } catch (err) {
      console.warn('[Voice Notes to MP3]', err);
      // Never lose the voice note: hand over the original file instead.
      if (source) save(source, name);
      status('error');
    }
  }

  HTMLAnchorElement.prototype.click = function () {
    if (isOurs(this)) { take(this); return; }
    return origClick.apply(this, arguments);
  };

  EventTarget.prototype.dispatchEvent = function (ev) {
    if (ev && ev.type === 'click' && isOurs(this)) { take(this); return true; }
    return origDispatch.apply(this, arguments);
  };

  async function toMp3(blob) {
    if (typeof lamejs === 'undefined' || !lamejs.Mp3Encoder) {
      throw new Error('MP3 encoder missing');
    }
    // Decoding into a 32 kHz context resamples for us.
    const ctx = new OfflineAudioContext(1, 1, RATE);
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer());

    const n = audio.length;
    let mono = audio.getChannelData(0);
    if (audio.numberOfChannels > 1) {
      const mix = new Float32Array(n);
      for (let c = 0; c < audio.numberOfChannels; c++) {
        const ch = audio.getChannelData(c);
        for (let i = 0; i < n; i++) mix[i] += ch[i] / audio.numberOfChannels;
      }
      mono = mix;
    }

    const encoder = new lamejs.Mp3Encoder(1, RATE, KBPS);
    const CHUNK = 1152 * 16;
    const pcm = new Int16Array(CHUNK);
    const parts = [];
    let lastYield = performance.now();

    for (let i = 0; i < n; i += CHUNK) {
      const len = Math.min(CHUNK, n - i);
      for (let j = 0; j < len; j++) {
        const s = Math.max(-1, Math.min(1, mono[i + j]));
        pcm[j] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      const out = encoder.encodeBuffer(len === CHUNK ? pcm : pcm.subarray(0, len));
      if (out.length) parts.push(out);
      // Long notes: give WhatsApp a breath so the page never freezes.
      if (performance.now() - lastYield > 30) {
        await new Promise((r) => setTimeout(r, 0));
        lastYield = performance.now();
      }
    }
    const tail = encoder.flush();
    if (tail.length) parts.push(tail);
    return new Blob(parts, { type: 'audio/mpeg' });
  }
})();
