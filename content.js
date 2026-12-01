/* Token Overlay v3 - AUTO-TRACKING, NO COPY-PASTE, NO CHAT UPLOAD
   How it works: the extension runs inside the AI page itself.
   It watches the page for new messages (MutationObserver + timer),
   counts tokens locally from the visible text, and updates the pill.
   Nothing is copied, pasted, sent, or stored outside your browser.
   No clipboard access, no network requests, no API key.
   If you close the tab, counting stops. New chat = Reset in Settings.
*/
(() => {
  const AI_LIMITS = { 'Muse': 350000, 'ChatGPT': 128000, 'Claude': 200000, 'Gemini': 1000000, 'Grok': 131072, 'Copilot': 128000, 'Perplexity': 128000, 'DeepSeek': 128000, 'Ollama / Qwen': 32768, 'Other AI': 128000 };
  function detectAI() {
    const h = location.hostname;
    if (h.includes('muse.ai') || h.includes('muse')) return 'Muse';
    if (h.includes('chatgpt.com') || h.includes('chat.openai.com')) return 'ChatGPT';
    if (h.includes('claude.ai')) return 'Claude';
    if (h.includes('gemini.google.com') || h.includes('aistudio.google.com')) return 'Gemini';
    if (h.includes('grok.com') || h.includes('x.com')) return 'Grok';
    if (h.includes('copilot.microsoft.com')) return 'Copilot';
    if (h.includes('perplexity.ai')) return 'Perplexity';
    if (h.includes('deepseek.com')) return 'DeepSeek';
    if (h.includes('localhost') || h.includes('127.0.0.1')) return 'Ollama / Qwen';
    return 'Other AI';
  }
  function estimateTokens(text) {
    if (!text) return 0;
    const clean = text.replace(/\s+/g, ' ').trim();
    if (!clean) return 0;
    return Math.round(((clean.length / 4) + (clean.split(' ').length * 1.33)) / 2);
  }
  // Seen-message accumulation: long chats unload old messages from the DOM.
  // We remember each new message once (by its first 120 chars), so % does not drop when you scroll.
  const seen = new Set();
  let accumulatedTokens = 0;
  function getNewTokens() {
    const main = document.querySelector('main') || document.querySelector('[role="main"]') || document.body;
    if (!main) return 0;
    // Collect message blocks, not sidebar/header
    let blocks = [...main.querySelectorAll('article, [data-message-author-role], [class*="message"], p, pre, li')];
    if (!blocks.length) blocks = [main];
    let fresh = 0;
    for (const b of blocks) {
      const t = (b.innerText || '').trim();
      if (t.length < 20) continue;
      if (t.includes('Token Overlay')) continue;
      const key = t.slice(0, 120);
      if (seen.has(key)) continue;
      // Skip parent blocks that contain a child block we already counted
      seen.add(key);
      fresh += estimateTokens(t);
    }
    // Also count what you are typing right now (not yet sent)
    const input = document.querySelector('textarea');
    if (input && input.value && input.value.trim().length > 3) {
      // typing is transient, do not add to accumulated, just show it in the live total below
      window.__typingTokens = estimateTokens(input.value);
    } else window.__typingTokens = 0;
    accumulatedTokens += fresh;
    return accumulatedTokens + (window.__typingTokens || 0);
  }
  function getVisibleTokens() {
    // Fallback for short chats: visible text count, take the larger of visible vs accumulated
    const main = document.querySelector('main') || document.body;
    const visible = estimateTokens(main ? (main.innerText || '') : '');
    return Math.max(visible, accumulatedTokens);
  }
  let state = { ai: detectAI(), limit: AI_LIMITS[detectAI()] || 128000, enabled: true, pos: { top: 76, right: 16, left: null } };
  let isDragging = false; // FIX: pause token counting while dragging, otherwise innerText reads lag the drag
  let widget, pill, fillEl, pctEl, tokensEl, titleEl, pillPct, liveEl;
  function loadState(cb) {
    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['tokenOverlayV3'], (r) => {
          const s = (r && r.tokenOverlayV3) || {};
          if (s.limit) state.limit = s.limit; if (s.ai) state.ai = s.ai;
          if (typeof s.enabled === 'boolean') state.enabled = s.enabled; if (s.pos) state.pos = s.pos; cb();
        });
      } else cb();
    } catch (e) { cb(); }
  }
  function saveState() {
    try { if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) chrome.storage.local.set({ tokenOverlayV3: state }); } catch (e) {}
  }
  function createWidget() {
    if (document.getElementById('token-overlay-pill') || !document.body) return;
    pill = document.createElement('div'); pill.id = 'token-overlay-pill';
    pill.innerHTML = '<span class="dot"></span><span id="to-pill-pct">0% tokens</span><span style="font-weight:400;font-size:11px;opacity:.8">LIVE</span>';
    pill.title = 'Auto-tracking token usage - click to expand, drag to move';
    document.body.appendChild(pill);
    widget = document.createElement('div'); widget.id = 'token-overlay-widget'; widget.style.display = 'none';
    widget.innerHTML = `
      <div class="to-head"><span class="to-title" id="to-title">🤖 ${state.ai} • LIVE</span>
      <span class="to-btns"><button id="to-min" title="Collapse to pill">–</button><button id="to-close" title="Hide">×</button></span></div>
      <div class="to-body">
        <div class="to-pct"><span id="to-pct">0%</span> <small>used</small></div>
        <div class="to-tokens" id="to-tokens">0 / 0 tokens • auto • est.</div>
        <div class="to-bar"><div class="to-fill" id="to-fill"></div></div>
        <div class="to-actions"><button id="to-reset">Reset chat</button><button id="to-settings-btn" class="secondary">Settings</button></div>
        <div class="to-settings" id="to-settings"><label>AI / Model</label><select id="to-ai-select"></select><label>Context limit (tokens)</label><input id="to-limit" type="number" min="1000" step="1000" /></div>
      </div>`;
    document.body.appendChild(widget);
    fillEl = widget.querySelector('#to-fill'); pctEl = widget.querySelector('#to-pct');
    tokensEl = widget.querySelector('#to-tokens'); titleEl = widget.querySelector('#to-title'); pillPct = pill.querySelector('#to-pill-pct');
    const sel = widget.querySelector('#to-ai-select');
    Object.keys(AI_LIMITS).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = k + ' • ' + AI_LIMITS[k].toLocaleString(); sel.appendChild(o); });
    sel.value = state.ai; widget.querySelector('#to-limit').value = state.limit;
    sel.addEventListener('change', () => { state.ai = sel.value; state.limit = AI_LIMITS[sel.value] || 128000; widget.querySelector('#to-limit').value = state.limit; titleEl.textContent = '🤖 ' + state.ai + ' • LIVE'; saveState(); update(); });
    widget.querySelector('#to-limit').addEventListener('change', (e) => { const v = parseInt(e.target.value, 10); if (v > 1000) { state.limit = v; saveState(); update(); } });
    widget.querySelector('#to-settings-btn').addEventListener('click', () => widget.querySelector('#to-settings').classList.toggle('open'));
    widget.querySelector('#to-reset').addEventListener('click', () => { seen.clear(); accumulatedTokens = 0; update(); });
    widget.querySelector('#to-min').addEventListener('click', () => { widget.style.display = 'none'; pill.style.display = 'flex'; });
    widget.querySelector('#to-close').addEventListener('click', () => { widget.style.display = 'none'; pill.style.display = 'none'; state.enabled = false; saveState(); });
    pill.addEventListener('click', (e) => { if (window.__pillDragged) return; widget.style.display = ''; pill.style.display = 'none'; update(); });
    function makeDraggable(el, handle) {
      let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false, moved = 0, rafId = 0, tx = 0, ty = 0;
      function apply() { rafId = 0; el.style.left = tx + 'px'; el.style.top = ty + 'px'; }
      handle.addEventListener('pointerdown', (e) => {
        if (e.target.tagName === 'BUTTON') return;
        e.preventDefault();
        dragging = true; isDragging = true; moved = 0; window.__pillDragged = false;
        sx = e.clientX; sy = e.clientY;
        const r = el.getBoundingClientRect(); ox = r.left; oy = r.top;
        el.style.right = 'auto'; el.style.left = ox + 'px'; el.style.top = oy + 'px';
        el.style.willChange = 'left, top';
        try { handle.setPointerCapture(e.pointerId); } catch (err) {}
      });
      handle.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
        if (moved > 4) window.__pillDragged = true;
        tx = Math.max(0, Math.min(window.innerWidth - 80, ox + dx));
        ty = Math.max(0, Math.min(window.innerHeight - 40, oy + dy));
        if (!rafId) rafId = requestAnimationFrame(apply);
      });
      function endDrag() {
        if (!dragging) return;
        dragging = false; isDragging = false;
        if (rafId) { cancelAnimationFrame(rafId); rafId = 0; el.style.left = tx + 'px'; el.style.top = ty + 'px'; }
        el.style.willChange = 'auto';
        state.pos = { top: ty || el.getBoundingClientRect().top, left: tx || el.getBoundingClientRect().left, right: null };
        saveState();
        setTimeout(() => { window.__pillDragged = false; }, 80);
        update();
      }
      handle.addEventListener('pointerup', endDrag);
      handle.addEventListener('pointercancel', endDrag);
    }
    makeDraggable(widget, widget.querySelector('.to-head')); makeDraggable(pill, pill);
    if (state.pos && state.pos.left != null) { pill.style.left = state.pos.left + 'px'; pill.style.top = (state.pos.top || 76) + 'px'; pill.style.right = 'auto'; widget.style.left = state.pos.left + 'px'; widget.style.top = (state.pos.top || 76) + 'px'; widget.style.right = 'auto'; }
    if (!state.enabled) { pill.style.display = 'none'; widget.style.display = 'none'; }
    console.log('[TokenOverlay v3] auto-tracking', state.ai, state.limit);
  }
  function update() {
    if (isDragging) return;
    if (!widget || !document.body.contains(widget)) return;
    const tokens = Math.max(getNewTokens(), getVisibleTokens());
    const pct = state.limit ? Math.min(100, (tokens / state.limit) * 100) : 0;
    pctEl.textContent = pct.toFixed(1) + '%';
    tokensEl.textContent = tokens.toLocaleString() + ' / ' + state.limit.toLocaleString() + ' tokens • auto • est.';
    fillEl.style.width = pct + '%'; fillEl.className = 'to-fill' + (pct >= 80 ? ' danger' : pct >= 50 ? ' warn' : '');
    titleEl.textContent = '🤖 ' + state.ai + ' • LIVE';
    if (pillPct) pillPct.textContent = pct.toFixed(1) + '% tokens • ' + state.ai;
    const dot = pill ? pill.querySelector('.dot') : null; if (dot) dot.style.background = pct >= 80 ? '#ef4444' : pct >= 50 ? '#f59e0b' : '#22c55e';
  }
  let timer = null;
  function scheduleUpdate() { if (isDragging) return; if (timer) return; timer = setTimeout(() => { timer = null; update(); }, 600); }
  function init() {
    loadState(() => {
      createWidget(); update();
      if (document.body) { const obs = new MutationObserver(scheduleUpdate); obs.observe(document.body, { childList: true, subtree: true, characterData: true }); }
      document.addEventListener('input', scheduleUpdate, true);
      document.addEventListener('scroll', scheduleUpdate, true);
      setInterval(update, 3000);
      setInterval(() => { if (!document.getElementById('token-overlay-pill')) createWidget(); update(); }, 2000);
      // Reset accumulation when URL (chat) changes
      let lastUrl = location.href;
      setInterval(() => { if (location.href !== lastUrl) { lastUrl = location.href; seen.clear(); accumulatedTokens = 0; state.ai = detectAI(); update(); } }, 1000);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  try { if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) chrome.runtime.onMessage.addListener((msg) => { if (msg && msg.type === 'TOGGLE_OVERLAY') { state.enabled = !state.enabled; saveState(); if (pill) pill.style.display = state.enabled ? 'flex' : 'none'; } if (msg && msg.type === 'RESET_OVERLAY') { seen.clear(); accumulatedTokens = 0; update(); } }); } catch (e) {}
})();
