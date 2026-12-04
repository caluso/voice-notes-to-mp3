/*
 * Runs in the extension's isolated world on WhatsApp Web.
 *
 * When WhatsApp opens a message menu for a voice note, this adds a
 * "Download as MP3" item right under WhatsApp's own "Download". Clicking it
 * arms hook.js and then presses WhatsApp's Download, so WhatsApp fetches the
 * audio as usual and hook.js swaps the .ogg for an MP3 before it is saved.
 *
 * WhatsApp's labels are translated, so nothing here matches on text: the
 * voice note is found by its data-testid and the Download item by the name
 * of its icon.
 */
(() => {
  'use strict';

  const ARM = 'vn2mp3:arm';
  const STATUS = 'vn2mp3:status';
  const MARK = 'data-vn2mp3';
  const t = (key) => chrome.i18n.getMessage(key) || key;

  // Which message the menu belongs to: the one the person last pointed at.
  let lastRow = null;
  const remember = (e) => {
    const row = e.target instanceof Element && e.target.closest('[data-id]');
    if (row) lastRow = row;
  };
  document.addEventListener('pointerdown', remember, true);
  document.addEventListener('contextmenu', remember, true);
  document.addEventListener('focusin', remember, true);

  const isVoiceNote = (row) =>
    !!row && row.isConnected &&
    !!row.querySelector('[data-testid="ptt_audio_body"], [data-testid*="audio"]');

  function findDownloadItem(menu) {
    for (const item of menu.querySelectorAll('[role="menuitem"]')) {
      const title = item.querySelector('svg title');
      if (title && /(^|-)download$/i.test(title.textContent.trim())) return item;
    }
    return null;
  }

  function decorate(menu) {
    if (menu.querySelector(`[role="menuitem"][${MARK}]`)) return;
    if (!isVoiceNote(lastRow)) return;

    // WhatsApp renders the menu first and its items a moment later, so an
    // empty or partial menu is simply tried again on the next change.
    const download = findDownloadItem(menu);
    if (!download) return;

    const item = download.cloneNode(true);
    item.setAttribute(MARK, '');
    item.removeAttribute('id');
    item.setAttribute('aria-label', t('menuItem'));
    relabel(item, t('menuItem'));

    item.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      document.dispatchEvent(new CustomEvent(ARM));
      download.click();
    });

    download.after(item);
  }

  // Swap the visible label inside the cloned item, leaving the icon alone.
  function relabel(item, text) {
    const walker = document.createTreeWalker(item, NodeFilter.SHOW_TEXT);
    let done = false;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.parentElement.closest('svg') || !node.nodeValue.trim()) continue;
      if (!done) { node.nodeValue = text; done = true; } else { node.nodeValue = ''; }
    }
    if (!done) item.append(text);
  }

  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      document.querySelectorAll('[role="menu"]').forEach(decorate);
    });
  }).observe(document.documentElement, { childList: true, subtree: true });

  // ---- status toast ---------------------------------------------------------

  let host = null;
  let hideTimer = 0;

  function toast(text, kind) {
    if (!host) {
      host = document.createElement('div');
      host.setAttribute(MARK, 'toast');
      const root = host.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          .t { position: fixed; left: 50%; bottom: 28px; transform: translate(-50%, 12px);
               max-width: min(440px, 90vw); padding: 11px 18px; border-radius: 999px;
               font: 500 14px/1.35 system-ui, -apple-system, "Segoe UI", sans-serif;
               color: #fff; background: #1f2c33; box-shadow: 0 6px 24px rgba(0,0,0,.28);
               opacity: 0; transition: opacity .18s, transform .18s; z-index: 2147483647;
               pointer-events: none; text-align: center; }
          .t.on { opacity: 1; transform: translate(-50%, 0); }
          .t.error { background: #8a1c2b; }
          .t.done { background: #0b6e4f; }
        </style>
        <div class="t" role="status" aria-live="polite"></div>`;
      document.body.appendChild(host);
    }
    const el = host.shadowRoot.querySelector('.t');
    el.textContent = text;
    el.className = `t on ${kind || ''}`;
    clearTimeout(hideTimer);
    if (kind !== 'working') {
      hideTimer = setTimeout(() => { el.className = 't'; }, kind === 'error' ? 6000 : 2500);
    }
  }

  document.addEventListener(STATUS, (e) => {
    switch (e.detail) {
      case 'working': toast(t('statusWorking'), 'working'); break;
      case 'done':    toast(t('statusDone'), 'done'); break;
      case 'error':   toast(t('statusError'), 'error'); break;
      case 'timeout': toast(t('statusOutdated'), 'error'); break;
    }
  });
})();
