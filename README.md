# TokenLens — Live AI Token Tracker

A small floating pill, like the Muse Call button, that auto-tracks token usage % for every AI. No copy-paste, no upload, counted locally.

Version 1.3.0 — MIT License.

## What it does
- Floating pill top-right, below Call: `0.6% tokens • Muse • LIVE`
- Click to expand: % used, tokens / limit, green/yellow/red bar, Reset, Settings
- Auto-tracks as you chat — new messages, typing, scrolling. No paste.
- Drag anywhere — smooth, no lag (requestAnimationFrame + counting paused while dragging)
- Auto-detects AI: Muse 350k, ChatGPT 128k, Claude 200k, Gemini 1M, Grok 131k, Copilot / Perplexity / DeepSeek 128k, Ollama / Qwen 32,768
- Works in Chrome / Edge / Brave. Use Muse in Chrome, not the desktop app — desktop apps cannot load extensions.

## Install (for users)
1. `chrome://extensions` > Developer mode ON > Load unpacked > pick this folder
2. Reload muse.ai / ChatGPT / Claude
3. Pill appears automatically. Done.

No account, no API key, nothing leaves your browser.

## Honest limit
No provider exposes exact live tokens, so this is an estimate from visible chat text. It says est. Good for 20% vs 85%, not for billing.

## Files
- `manifest.json`, `content.js`, `overlay.css`, `popup.html`, `popup.js` — extension
- `TokenOverlay.py`, `TokenOverlay.bat` — Windows desktop overlay, auto-clipboard
- `bookmarklet.js` — no-install pill
- `test-chat.html` — test page

## Publish
See PUBLISH.md for GitHub + Chrome Web Store + promotion checklist.
